import type { Metadata } from "next";
import { DocumentsModule } from "@/components/documents/DocumentsModule";

export const metadata: Metadata = { title: "Document & Risk" };

export default function Page() {
  return <DocumentsModule />;
}
