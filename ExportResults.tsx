import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Download, FileText, Sheet } from "lucide-react";

interface ExportResultsProps {
  eventId: number;
  eventName: string;
}

export default function ExportResults({ eventId, eventName }: ExportResultsProps) {
  const csvMutation = trpc.exports.csv.useQuery(
    { eventId },
    { enabled: false }
  );

  const docxMutation = trpc.exports.docx.useQuery(
    { eventId },
    { enabled: false }
  );

  const handleExportCSV = async () => {
    try {
      const result = await csvMutation.refetch();
      if (result.data?.csv) {
        const element = document.createElement("a");
        const file = new Blob([result.data.csv], { type: "text/csv" });
        element.href = URL.createObjectURL(file);
        element.download = `${eventName}-export.csv`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        toast.success("CSV exported successfully!");
      }
    } catch (error) {
      toast.error("Failed to export CSV");
    }
  };

  const handleExportDOCX = async () => {
    try {
      const result = await docxMutation.refetch();
      if (result.data?.buffer) {
        const binaryString = atob(result.data.buffer);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const element = document.createElement("a");
        const file = new Blob([bytes], {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        });
        element.href = URL.createObjectURL(file);
        element.download = `${eventName}-export.docx`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        toast.success("DOCX exported successfully!");
      }
    } catch (error) {
      toast.error("Failed to export DOCX");
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-serif font-bold">Export Results</h2>

      <Card className="p-6 space-y-4">
        <p className="text-muted-foreground">Download tournament data in your preferred format</p>

        <div className="grid md:grid-cols-2 gap-4">
          {/* CSV Export */}
          <Card className="p-4 border-2 border-border hover:border-accent/50 transition-colors">
            <div className="flex items-start gap-4">
              <Sheet className="w-8 h-8 text-accent flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="font-semibold mb-1">CSV Export</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Spreadsheet format compatible with Excel, Google Sheets, and other tools
                </p>
                <Button
                  onClick={handleExportCSV}
                  disabled={csvMutation.isPending}
                  className="w-full gap-2"
                  variant="outline"
                >
                  <Download className="w-4 h-4" />
                  {csvMutation.isPending ? "Exporting..." : "Export as CSV"}
                </Button>
              </div>
            </div>
          </Card>

          {/* DOCX Export */}
          <Card className="p-4 border-2 border-border hover:border-accent/50 transition-colors">
            <div className="flex items-start gap-4">
              <FileText className="w-8 h-8 text-accent flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="font-semibold mb-1">DOCX Export</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Professional Word document with formatted tables and event details
                </p>
                <Button
                  onClick={handleExportDOCX}
                  disabled={docxMutation.isPending}
                  className="w-full gap-2"
                  variant="outline"
                >
                  <Download className="w-4 h-4" />
                  {docxMutation.isPending ? "Exporting..." : "Export as DOCX"}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="bg-secondary/50 p-4 rounded text-sm">
          <p className="font-semibold mb-2">What's included:</p>
          <ul className="space-y-1 text-muted-foreground">
            <li>✓ Event details and tournament format</li>
            <li>✓ All registered teams and captains</li>
            <li>✓ Complete fixture schedule and results</li>
            <li>✓ Final standings and points table</li>
          </ul>
        </div>
      </Card>
    </div>
  );
}
