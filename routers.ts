import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { createEvent, getEventById, getEventsByUser, createTeam, getTeamsByEvent, createFixture, getFixturesByEvent, createMatch, updateMatchScore, getMatchByFixture, getStandingsByEvent, createGallery, getGalleriesByEvent, createNotification, getUserNotifications } from "./db";
import { generateFixtures } from "./fixtures";
import { generateCSV, generateDOCX } from "./export";
import { TRPCError } from "@trpc/server";
import { storagePut } from "./storage";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Event management
  events: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        sportType: z.string().min(1),
        format: z.enum(["single_elimination", "double_elimination", "round_robin", "league"]),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        venue: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return createEvent({
          ...input,
          createdBy: ctx.user.id,
          status: "draft",
        });
      }),

    getById: publicProcedure
      .input(z.object({ eventId: z.number() }))
      .query(async ({ input }) => {
        return getEventById(input.eventId);
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return getEventsByUser(ctx.user.id);
    }),
  }),

  // Team management
  teams: router({
    register: publicProcedure
      .input(z.object({
        eventId: z.number(),
        name: z.string().min(1),
        department: z.string().min(1),
        captainName: z.string().min(1),
        captainPhone: z.string().optional(),
        captainEmail: z.string().email().optional(),
        playerCount: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return createTeam(input);
      }),

    getByEvent: publicProcedure
      .input(z.object({ eventId: z.number() }))
      .query(async ({ input }) => {
        return getTeamsByEvent(input.eventId);
      }),
  }),

  // Fixture management
  fixtures: router({
    generate: protectedProcedure
      .input(z.object({
        eventId: z.number(),
        format: z.enum(["single_elimination", "double_elimination", "round_robin", "league"]),
      }))
      .mutation(async ({ ctx, input }) => {
        const event = await getEventById(input.eventId);
        if (!event || event.createdBy !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        const teams = await getTeamsByEvent(input.eventId);
        const teamIds = teams.map(t => t.id);

        const fixtureData = generateFixtures(input.eventId, teamIds, input.format);

        // Batch create fixtures
        const created = [];
        for (const fixture of fixtureData) {
          const result = await createFixture(fixture);
          created.push(result);
        }

        return { count: created.length, fixtures: fixtureData };
      }),

    getByEvent: publicProcedure
      .input(z.object({ eventId: z.number() }))
      .query(async ({ input }) => {
        return getFixturesByEvent(input.eventId);
      }),
  }),

  // Match management
  matches: router({
    updateScore: protectedProcedure
      .input(z.object({
        matchId: z.number(),
        teamAScore: z.number(),
        teamBScore: z.number(),
      }))
      .mutation(async ({ input }) => {
        return updateMatchScore(input.matchId, input.teamAScore, input.teamBScore);
      }),

    getByFixture: publicProcedure
      .input(z.object({ fixtureId: z.number() }))
      .query(async ({ input }) => {
        return getMatchByFixture(input.fixtureId);
      }),
  }),

  // Standings
  standings: router({
    getByEvent: publicProcedure
      .input(z.object({ eventId: z.number() }))
      .query(async ({ input }) => {
        return getStandingsByEvent(input.eventId);
      }),
  }),

  // Gallery
  gallery: router({
    upload: protectedProcedure
      .input(z.object({
        eventId: z.number(),
        title: z.string().min(1),
        description: z.string().optional(),
        imageData: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const event = await getEventById(input.eventId);
        if (!event || event.createdBy !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        const buffer = Buffer.from(input.imageData, "base64");
        const fileName = `gallery-${Date.now()}.jpg`;
        const s3Key = `events/${input.eventId}/gallery/${fileName}`;

        const { url } = await storagePut(s3Key, buffer, "image/jpeg");

        return createGallery({
          eventId: input.eventId,
          title: input.title,
          description: input.description,
          imageUrl: url,
          thumbnailUrl: url,
          s3Key,
          uploadedBy: ctx.user.id,
        });
      }),

    getByEvent: publicProcedure
      .input(z.object({ eventId: z.number() }))
      .query(async ({ input }) => {
        return getGalleriesByEvent(input.eventId);
      }),
  }),

  // Notifications
  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserNotifications(ctx.user.id);
    }),

    create: protectedProcedure
      .input(z.object({
        userId: z.number(),
        eventId: z.number().optional(),
        type: z.enum(["score_update", "match_start", "match_end", "bracket_advance", "event_update"]),
        title: z.string(),
        message: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return createNotification(input);
      }),
  }),

  exports: router({
    csv: protectedProcedure
      .input(z.object({ eventId: z.number() }))
      .query(async ({ ctx, input }) => {
        const event = await getEventById(input.eventId);
        if (!event || event.createdBy !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        const csv = await generateCSV(input.eventId);
        return { csv, filename: `${event.name}-export.csv` };
      }),

    docx: protectedProcedure
      .input(z.object({ eventId: z.number() }))
      .query(async ({ ctx, input }) => {
        const event = await getEventById(input.eventId);
        if (!event || event.createdBy !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        const buffer = await generateDOCX(input.eventId);
        return { buffer: buffer.toString("base64"), filename: `${event.name}-export.docx` };
      }),
  }),

  // AI Match Summaries
  summaries: router({
    generate: protectedProcedure
      .input(z.object({
        matchId: z.number(),
        teamAName: z.string(),
        teamBName: z.string(),
        scoreA: z.number(),
        scoreB: z.number(),
        sport: z.string(),
        timeline: z.array(z.object({
          time: z.string(),
          event: z.string(),
          team: z.string(),
        })).optional(),
      }))
      .mutation(async ({ input }) => {
        try {
          const { generateMatchSummary } = await import("./matchSummary");
          const summary = await generateMatchSummary({
            teamAName: input.teamAName,
            teamBName: input.teamBName,
            scoreA: input.scoreA,
            scoreB: input.scoreB,
            sport: input.sport,
            timeline: input.timeline,
          });
          return { summary, success: true };
        } catch (error) {
          console.error("Failed to generate summary:", error);
          return { summary: "", success: false, error: String(error) };
        }
      }),
  }),

  // Email Notifications  
  emailNotifications: router({
    sendScoreUpdate: protectedProcedure
      .input(z.object({
        recipientEmail: z.string().email(),
        teamAName: z.string(),
        scoreA: z.number(),
        teamBName: z.string(),
        scoreB: z.number(),
        eventName: z.string(),
      }))
      .mutation(async ({ input }) => {
        const { sendScoreUpdateEmail } = await import("./emailNotifications");
        const success = await sendScoreUpdateEmail(
          input.teamAName,
          input.scoreA,
          input.teamBName,
          input.scoreB,
          input.recipientEmail,
          input.eventName
        );
        return { success };
      }),

    sendMatchFinished: protectedProcedure
      .input(z.object({
        recipientEmail: z.string().email(),
        teamAName: z.string(),
        scoreA: z.number(),
        teamBName: z.string(),
        scoreB: z.number(),
        eventName: z.string(),
        summary: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { sendMatchFinishedEmail } = await import("./emailNotifications");
        const success = await sendMatchFinishedEmail(
          input.teamAName,
          input.scoreA,
          input.teamBName,
          input.scoreB,
          input.recipientEmail,
          input.eventName,
          input.summary
        );
        return { success };
      }),
  }),
});

export type AppRouter = typeof appRouter;
