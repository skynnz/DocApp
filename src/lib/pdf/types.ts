export type PdfExportOptions = {
  pageSize: "A4" | "Letter";
  orientation: "portrait" | "landscape";
  includeCover: boolean;
  includeCoverKicker: boolean;
  includeCoverTitle: boolean;
  includeCoverSubtitle: boolean;
  coverSubtitle: string;
  includeCoverAuthor: boolean;
  includeCoverDate: boolean;
  includeToc: boolean;
  tocDepth: "h1" | "h1-h2";
  includeHeader: boolean;
  includeHeaderTitle: boolean;
  includeFooter: boolean;
  includeFooterAppName: boolean;
  includePageNumbers: boolean;
  includeFooterDate: boolean;
};

export const DEFAULT_PDF_OPTIONS: PdfExportOptions = {
  pageSize: "A4",
  orientation: "portrait",
  includeCover: true,
  includeCoverKicker: true,
  includeCoverTitle: true,
  includeCoverSubtitle: true,
  coverSubtitle: "",
  includeCoverAuthor: false,
  includeCoverDate: false,
  includeToc: true,
  tocDepth: "h1-h2",
  includeHeader: true,
  includeHeaderTitle: true,
  includeFooter: true,
  includeFooterAppName: false,
  includePageNumbers: true,
  includeFooterDate: false,
};
