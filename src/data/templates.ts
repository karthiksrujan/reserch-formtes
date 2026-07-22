import { FormatTemplate } from "../types";

export interface TemplateConfig {
  id: FormatTemplate;
  name: string;
  description: string;
  columns: 1 | 2;
  fontFamily: string;
  citationStyle: "numerical" | "author-year";
  sectionPrefix: "roman" | "arabic" | "letter" | "none";
  latexPreamble: string;
}

export const ACADEMIC_TEMPLATES: Record<FormatTemplate, TemplateConfig> = {
  IEEE: {
    id: "IEEE",
    name: "IEEE Transactions & Conference",
    description: "Two-column IEEE standard layout with Roman numeral section headings and numerical bracket citations [1].",
    columns: 2,
    fontFamily: "Times New Roman, Times, serif",
    citationStyle: "numerical",
    sectionPrefix: "roman",
    latexPreamble: `\\documentclass[conference]{IEEEtran}
\\usepackage{cite}
\\usepackage{amsmath,amssymb,amsfonts}
\\usepackage{algorithmic}
\\usepackage{graphicx}
\\usepackage{textcomp}
\\usepackage{xcolor}`,
  },
  APA: {
    id: "APA",
    name: "APA 7th Edition",
    description: "Single-column format with running headers, title page structure, and author-year citations (Smith et al., 2024).",
    columns: 1,
    fontFamily: "Arial, sans-serif",
    citationStyle: "author-year",
    sectionPrefix: "none",
    latexPreamble: `\\documentclass[apa,12pt,doc]{apa7}
\\usepackage[american]{babel}
\\usepackage{csquotes}
\\usepackage[style=apa,backend=biber]{biblatex}`,
  },
  MLA: {
    id: "MLA",
    name: "MLA 9th Edition",
    description: "Humanities standard format with double spacing, 1-inch margins, and parenthetical in-text citations.",
    columns: 1,
    fontFamily: "Times New Roman, Times, serif",
    citationStyle: "author-year",
    sectionPrefix: "none",
    latexPreamble: `\\documentclass[12pt]{article}
\\usepackage{mla}
\\usepackage[margin=1in]{geometry}`,
  },
  ACM: {
    id: "ACM",
    name: "ACM Conference Format (acmart)",
    description: "Association for Computing Machinery two-column layout with CCS concepts and DOI metadata fields.",
    columns: 2,
    fontFamily: "Linux Libertine, Times New Roman, serif",
    citationStyle: "numerical",
    sectionPrefix: "arabic",
    latexPreamble: `\\documentclass[sigconf]{acmart}
\\usepackage{booktabs}
\\acmConference[Conference'26]{ACM Conference}{2026}{USA}`,
  },
  LNCS: {
    id: "LNCS",
    name: "Springer LNCS",
    description: "Lecture Notes in Computer Science single-column format widely used in AI, computer science, and engineering.",
    columns: 1,
    fontFamily: "Times New Roman, serif",
    citationStyle: "numerical",
    sectionPrefix: "arabic",
    latexPreamble: `\\documentclass{llncs}
\\usepackage{graphicx}
\\usepackage{amsmath}`,
  },
  Harvard: {
    id: "Harvard",
    name: "Harvard Academic Style",
    description: "Standard British and international university research paper format with Harvard author-date citation rules.",
    columns: 1,
    fontFamily: "Georgia, serif",
    citationStyle: "author-year",
    sectionPrefix: "arabic",
    latexPreamble: `\\documentclass[11pt,a4paper]{article}
\\usepackage{natbib}
\\bibliographystyle{harvard}`,
  },
};
