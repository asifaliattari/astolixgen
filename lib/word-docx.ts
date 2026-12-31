/**
 * Build a minimal .docx file whose paragraphs hold native, editable Word
 * equations (OMML <m:oMath>). Each equation string is one line of MathML;
 * each becomes one paragraph in the document.
 *
 * The file is a plain zip: [Content_Types].xml + _rels/.rels +
 * word/document.xml (+ word/_rels/document.xml.rels). Word opens it as a
 * normal document and the equations are editable, copyable into an
 * assignment, and re-savable.
 */
import JSZip from "jszip";
import { mathmlToOmml } from "./mathml-omml";

const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`;

const PACKAGE_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;

const DOCUMENT_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`;

function documentXml(paragraphs: string[]): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"><w:body>${paragraphs.join("")}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`;
}

/**
 * Build the .docx as a Blob. `equations` is an array of MathML strings
 * (one per line). Lines with no maths in them are skipped; when every line
 * is empty the document holds a single blank paragraph.
 */
export async function buildWordDocx(equations: string[]): Promise<Blob> {
  const paras = equations
    .map((mathml) => mathmlToOmml(mathml))
    .filter((omml) => omml !== "")
    .map((omml) => `<w:p><m:oMath>${omml}</m:oMath></w:p>`);
  const body = paras.length > 0 ? paras : ["<w:p></w:p>"];
  const zip = new JSZip();
  zip.file("[Content_Types].xml", CONTENT_TYPES);
  zip.folder("_rels")!.file(".rels", PACKAGE_RELS);
  zip.folder("word")!.file("document.xml", documentXml(body));
  zip.folder("word")!.folder("_rels")!.file("document.xml.rels", DOCUMENT_RELS);
  return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml" });
}
