import type { Metadata } from "next";
import { Barcode, Receipt, Rule } from "@/components/Receipt";
import WorkIndex from "@/components/WorkIndex";
import { workItems } from "@/lib/site";

export const metadata: Metadata = { title: "Work" };

export default function Work() {
  const rows = workItems();
  return (
    <Receipt>
      <Rule variant="stars" />
      <p className="eyebrow center">Index — {String(rows.length).padStart(2, "0")} items</p>
      <h1 className="display center">Work</h1>
      <p className="center muted">A limited selection of work from the past few years.</p>
      <Rule />
      <WorkIndex rows={rows} showType />
      <Rule variant="double" />
      <Barcode value="JMB-WORK-INDEX" />
    </Receipt>
  );
}
