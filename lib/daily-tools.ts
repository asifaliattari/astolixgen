/** Small daily-life tools for astolixgen.com — all run 100% in the visitor's
 * browser. No uploads, no sign-up, no server processing. */

export type DailyTool = {
  slug: string;
  name: string;
  emoji: string;
  desc: string;
  lede: string;
  image?: string;
  imageCredit?: string;
  howTo: string[];
  example: string;
  limits: string;
  /** Real questions visitors ask about this tool — only where they exist. */
  faq?: { q: string; a: string }[];
};

export const DAILY_TOOLS: DailyTool[] = [
  {
    slug: "health-tracker",
    image: "/images/batch-c/health-tracker.jpg",
    imageCredit: "Photo: BLM Oregon & Washington (Public domain)",
    name: "Health Tracker",
    emoji: "💪",
    desc: "Track food, water, exercise and medicines, with a daily calorie target and a food guide for your health condition.",
    lede: "Add your name, profile and any health condition, then log food and water and see your day against your calorie target — with a food guide (what to eat, what to avoid) that fits your condition. Everything stays in your browser — no account, nothing uploaded.",
    howTo: ["Set your profile (age, weight, height, activity, goal) to get your BMI and daily calorie target.", "Add food from the common list or your own entry, log water by the glass, and add exercise by minutes.", "Tick medicines off as you take them, and check the Reports tab for your last 7 days."],
    example: "Example: a 65 kg adult aiming to stay at the same weight gets a target near 2,200 kcal a day, and a 30-minute brisk walk burns roughly 120 kcal.",
    limits: "Calorie and exercise figures are estimates, not exact measurements. General information only — this tool does not diagnose, treat or replace a doctor's advice. Your records live only in this browser on this device.",
    faq: [
      { q: "Are the calorie figures exact?", a: "No. Food calories come from common serving sizes and exercise burn from standard activity values and your weight, so every figure is an estimate. Use them to see the pattern of your week, not as an exact measurement." },
      { q: "Does this tool replace a doctor?", a: "No. It is general information only — it does not diagnose, treat or replace a doctor's advice. Talk to your doctor about lab results, medicines and any health condition, and follow your doctor, not the food guide, if they disagree." },
      { q: "Where is my data stored?", a: "Only in this browser, on this device. There is no account and nothing is uploaded or sent anywhere. Clearing your browser data erases it too." },
    ],
  },
  {
    slug: "image-resizer",
    image: "/images/batch-c/image-resizer.jpg",
    imageCredit: "Photo: Ximonic (Simo Räsänen) (CC BY-SA 3.0)",
    name: "Image Resizer",
    emoji: "🖼️",
    desc: "Resize any photo to an exact width and height, with or without keeping its shape.",
    lede: "Upload a photo, pick a new size, and download the resized image. Your photo never leaves your browser.",
    howTo: ["Upload a photo (JPG, PNG or WebP).", "Set the new width and height, with or without keeping the photo's shape.", "Download the resized image."],
    example: "Example: a 4000×3000 phone photo resized to 1200×900 for a form upload.",
    limits: "The tool scales the whole photo to the size you set — it does not crop. Your photo never leaves your browser.",
    faq: [
      { q: "Can I enlarge a small photo?", a: "Yes, but enlarging a photo beyond its original size softens the detail — resizing cannot add detail that was never in the photo. It works best for making large photos smaller." },
      { q: "Which download format should I choose?", a: "PNG keeps transparency and full quality but makes the largest file. JPG is smallest for photos but loses transparency. WebP is small and modern, and works in most browsers and apps." },
    ],
  },
  {
    slug: "image-compressor",
    image: "/images/batch-c/image-compressor.jpg",
    imageCredit: "Photo: Dmitry Makeev (CC BY-SA 4.0)",
    name: "Image Compressor",
    emoji: "🗜️",
    desc: "Shrink a photo's file size for WhatsApp, email or a form, without ruining it.",
    lede: "Pick a quality level and see the new file size before you download. Perfect for uploads with a size limit.",
    howTo: ["Upload a photo.", "Choose a quality level.", "Compare the new file size, then download."],
    example: "Example: a large phone photo compressed down so it fits under a form's upload size limit.",
    limits: "Quality settings shrink JPEG and WebP photos most; PNG files shrink less because PNG is already lossless. Your photo never leaves your browser.",
    faq: [
      { q: "Why is my PNG still large after compressing?", a: "PNG is a lossless format, so the quality slider does not apply to it — the picture is stored exactly, with no quality to trade away. If you need a much smaller file, choose JPG or WebP as the download format instead." },
      { q: "Is my photo uploaded anywhere?", a: "No. Compression happens entirely inside your browser — the photo is never sent to a server." },
    ],
  },
  {
    slug: "password-generator",
    image: "/images/batch-c/password-generator.jpg",
    imageCredit: "Photo: zaphad1 (CC BY 2.0)",
    name: "Password Generator",
    emoji: "🔑",
    desc: "Create a strong, random password in one click — letters, numbers and symbols.",
    lede: "Choose a length and character types, generate a password, and copy it. Nothing is saved or sent anywhere.",
    howTo: ["Choose a length and which character types to include.", "Generate a password.", "Copy it into your password manager or account."],
    example: "Example: a 16-character password using upper- and lower-case letters, numbers and symbols.",
    limits: "Passwords are generated randomly in your browser and are never saved or sent anywhere — copy yours before you leave the page, or it is gone.",
    faq: [
      { q: "Is my password saved anywhere?", a: "No. It is generated in your browser with a secure random generator and is never saved or sent anywhere. Copy it into a password manager before you leave the page." },
      { q: "What makes a password strong?", a: "Length and variety together. The strength shown here counts both: a longer password scores higher, and using more character types (upper-case, lower-case, numbers, symbols) scores higher than letters alone." },
    ],
  },
  {
    slug: "jwt-secret-generator",
    image: "/images/batch-c/jwt-secret-generator.jpg",
    imageCredit: "Photo: Martin Vorel (CC BY-SA 4.0)",
    name: "JWT Secret Generator",
    emoji: "🔐",
    desc: "Generate a secure JWT secret or password — pick the format and length you need.",
    lede: "Choose a format (Base64URL, Hex, Base64 or a custom password) and a length, generate a secret, and copy it. Everything runs in your browser — nothing is saved or sent anywhere.",
    howTo: ["Pick the format your app needs — Base64URL is the usual JWT secret format.", "Choose a length (32 bytes / 256 bits or more for HS256 signing).", "Generate, then copy the secret — or the ready-made .env line — into your project."],
    example: "Example: a 32-byte Base64URL secret for signing HS256 JWTs, copied into a .env file as JWT_SECRET=...",
    limits: "Secrets are generated randomly in your browser and are never saved or sent anywhere — copy yours before you leave the page, or it is gone. Never commit a real secret to git or share it in chat.",
  },
  {
    slug: "unit-converter",
    image: "/images/batch-c/unit-converter.jpg",
    imageCredit: "Photo: Clément Bucco-Lechat (CC BY-SA 3.0)",
    name: "Unit Converter",
    emoji: "📏",
    desc: "Convert length, weight and temperature — feet to metres, kg to pounds, °C to °F.",
    lede: "Type a value, pick the units, and get the answer instantly. Works offline in your browser.",
    howTo: ["Type a value.", "Pick the unit you have and the unit you want.", "Read the converted result instantly."],
    example: "Example: 5 feet converts to about 1.52 metres; 10 kg converts to about 22 pounds.",
    limits: "Covers length, weight and temperature only. Results are rounded for display.",
  },
  {
    slug: "age-calculator",
    image: "/images/batch-c/age-calculator.jpg",
    imageCredit: "Photo: JIP (CC BY-SA 3.0)",
    name: "Age Calculator",
    emoji: "🎂",
    desc: "Find your exact age in years, months and days from your date of birth.",
    lede: "Enter your date of birth and see your exact age, total days lived, and your next birthday.",
    howTo: ["Enter your date of birth.", "See your exact age in years, months and days, plus total days lived and your next birthday."],
    example: "Example: someone born 1 January 2000 is 26 years old on 1 January 2026.",
    limits: "Uses the date you enter and counts whole calendar days, so the result is the same in any time zone.",
  },
  {
    slug: "word-counter",
    image: "/images/batch-c/word-counter.jpg",
    imageCredit: "Photo: Shixart1985 (CC BY 2.0)",
    name: "Word Counter",
    emoji: "✍️",
    desc: "Count words, characters and sentences in any text, with reading time.",
    lede: "Paste your text and instantly see words, characters, sentences, paragraphs and estimated reading time.",
    howTo: ["Paste or type your text.", "See words, characters, sentences, paragraphs and estimated reading time instantly."],
    example: "Example: paste an essay draft to check it fits a 500-word limit before submitting.",
    limits: "Counts are based on the text as typed — extra spaces and line breaks can change the count slightly. Reading time is an estimate, not exact.",
  },
  {
    slug: "magnifier",
    image: "/images/batch-c/magnifier.jpg",
    imageCredit: "Photo: PLBechly (CC BY-SA 4.0)",
    name: "Magnifier",
    emoji: "🔍",
    desc: "Zoom into a photo with a magnifying lens, or blow up small text so it is easy to read.",
    lede: "Upload a photo and move the lens over it to see fine detail, or paste small text and read it in huge, high-contrast letters.",
    howTo: ["Upload a photo and move the lens over it to see fine detail.", "Or paste small text to read it in huge, high-contrast letters."],
    example: "Example: zoom into a medicine label or a small receipt to read the fine print.",
    limits: "The lens enlarges what is already in the photo — it cannot sharpen a blurry image beyond its original detail.",
  },
  {
    slug: "math-equation-editor",
    image: "/images/batch-f/math-equation-editor.jpg",
    imageCredit: "Photo: Andrew Krizhanovsky (Public domain)",
    name: "Free Math Equation Editor",
    emoji: "∑",
    desc: "Free MathType-style equation editor — build maths visually, copy into Word as a real editable equation.",
    lede: "Write Math Equations. Copy. Paste. Done. Build fractions, roots, integrals, matrices and more with a click — no LaTeX needed — then copy the equation into Microsoft Word as a real editable equation, or download it as PNG, SVG, PDF or a Word file. A free online math equation editor for VU and university students, teachers and researchers. No sign-up, no payment, everything runs in your browser.",
    howTo: ["Click a line in the workspace, then click symbols in the left sidebar — or just type. Fractions, roots, integrals and matrices build themselves as you go.", "Use a Quick Template (quadratic formula, Pythagoras, limits, matrices…) to load a ready equation, then edit it.", "Click Copy for Word, then paste into Word with Ctrl+V. If Word pastes it as text, use Download Word (.docx) instead — open the file and copy the equation from there.", "Or download the equation as a PNG or SVG image, export a PDF, or copy the LaTeX, MathML or plain text."],
    example: "Example: a VU student writing the quadratic formula for an assignment — click the template, copy it for Word, paste into the Word document, and the equation stays editable.",
    limits: "The editor covers standard LaTeX maths — very advanced packages and handwriting input are not supported. Whether 'Copy for Word' arrives as an editable equation depends on Word's clipboard handling on your computer; the Download Word (.docx) file always holds a native, editable Word equation. Google Docs does not accept pasted equations — use the PNG image there. Your saved equations live only in this browser, on this device.",
    faq: [
      { q: "Is this really free?", a: "Yes — no account, no trial, no watermark, no usage limit. The editor, the preview and all the downloads run entirely in your browser." },
      { q: "How do I paste an equation into Word?", a: "Click “Copy for Word”, then press Ctrl+V in Word — the equation should arrive as a real, editable equation you can double-click to edit. If Word pastes it as text instead, click “Download Word (.docx)”, open the file, and copy the equation from there into your assignment." },
      { q: "Why did Word paste my equation as text?", a: "Word's clipboard handling varies by version and computer. The .docx download is the reliable route: it holds the equation in Word's own native format (OMML), so it always opens as an editable equation." },
      { q: "Does it work in Google Docs?", a: "Google Docs does not accept pasted equations. For Docs, download the PNG image and insert it as a picture — or open the .docx in Word first, copy the equation there, and paste it into Docs from Word." },
      { q: "Do I need to learn LaTeX?", a: "No. Click symbols in the sidebar and the equation builds visually, like MathType. LaTeX is only there if you want it — the Copy LaTeX button gives you the code for papers and assignments." },
      { q: "Where is my work saved?", a: "In your browser only. The workspace autosaves on this device, and anything you save to history stays there too. Nothing is uploaded or sent anywhere." },
    ],
  },
  {
    slug: "pdf-editor",
    image: "/images/batch-f/pdf-editor.jpg",
    imageCredit: "Photo: EFTA (Public domain)",
    name: "Free PDF Editor",
    emoji: "📄",
    desc: "Read a PDF like a book, edit its text, highlight and annotate it, fill forms and sign it, then merge, crop and reorder its pages — free, in your browser.",
    lede: "A free PDF reader and editor that works like PDFgear, right in your browser — no upload, no account, no watermark. Open a PDF and read it page by page with zoom and find text, click a line and retype it, highlight, underline and strike through text, add sticky notes, shapes, drawings, text boxes and stamps, fill in form fields, draw or type a signature, crop pages, merge several PDFs into one, split out the pages you need, and download it all as a new PDF. A free online PDF editor for VU and university students, teachers and researchers.",
    howTo: ["Click “Add PDFs or images” and choose your files — they never leave this browser. Scroll through the whole document, zoom in or out, or use “Find text”.", "To edit a line: pick the “Edit text” tool and click the line, then type the replacement. The old line is covered with white — a PDF cannot reflow text like Word.", "To mark up: pick Highlight, Underline or Strikethrough and select the text; or use Note, Text box, shapes, Draw or Stamp. Pick “Fill form” to type into a form field, or “Draw a signature” to sign.", "Reorder pages with ↑ ↓, rotate with ⟳, delete with ✕, crop with the Crop tool, or insert a blank page. Tick pages to extract just those, then click “Download merged PDF”."],
    example: "Example: a VU student with an assignment PDF — open it, fix a typo on page 2 with the Edit text tool, highlight the key paragraph, sign the last page, add page numbers, and download a single PDF to submit.",
    limits: "Text already printed inside a PDF cannot be reflowed like Word — edits cover the old line with white and type new text on top in a plain font. This tool does not do OCR, does not convert PDF to Word, and has no AI chat. Password-protected PDFs may not open. Very large files (over ~25 MB or 100 pages) may be slow on a phone. Your files are processed in this browser only and are never uploaded.",
    faq: [
      { q: "Is this really free?", a: "Yes — no account, no trial, no watermark, no page limit. Reading, editing text, highlighting, notes, shapes, signatures, form filling, merging, splitting, rotating, cropping and page numbers are all free, and everything runs in your browser." },
      { q: "Is my PDF uploaded anywhere?", a: "No. Your files are read and rebuilt entirely in your browser on your own device. Nothing is sent to a server, and closing the page removes them." },
      { q: "Can I edit the text already in my PDF?", a: "Yes, with one honest limit: pick the “Edit text” tool, click a line and type the replacement. The old line is covered with white and the new text is typed on top, because a PDF stores text as fixed print instructions and cannot reflow like Word. The replacement uses a plain font and does not push the rest of the line along." },
      { q: "Can I merge several PDFs into one?", a: "Yes. Add all the files, arrange the pages in the order you want with the ↑ ↓ buttons, then click “Download merged PDF”. Images are added as full pages too." },
      { q: "How do I take just a few pages out of a PDF?", a: "Tick the “Extract” box on each page you want, then click “Download selected pages” — you get a new PDF with only those pages, in the order shown." },
      { q: "Can I sign a PDF with this?", a: "Yes — click “Draw a signature” and sign with your mouse or finger, type your name in script, or upload a photo or scan of your signature. Then click on the page where it should go. The downloaded PDF carries it on the page." },
    ],
  },
];

export function getDailyTool(slug: string): DailyTool | undefined {
  return DAILY_TOOLS.find((t) => t.slug === slug);
}

/** Extra written guide per daily tool: what it is for, practical tips, and
 *  FAQ entries that extend (never replace) any faq already on the tool.
 *  Rendered by app/daily-tools/[slug]/page.tsx. */
export type DailyToolGuide = {
  about: string;
  tips: string[];
  faq?: { q: string; a: string }[];
};

export const DAILY_TOOL_GUIDES: Record<string, DailyToolGuide> = {
  "health-tracker": {
    about:
      "This tracker is a daily diary for food, water, exercise and medicines, built around a personal calorie target from your profile — age, weight, height, activity and goal — with BMI shown alongside. A food guide suggests what to eat and what to avoid for the health condition you select, and the Reports tab summarises your last seven days so patterns, not single meals, guide your choices. It is general information for organising your day, never a diagnosis or a substitute for your doctor.",
    tips: [
      "Log food as you eat it; end-of-day recall quietly drops snacks and drinks.",
      "Judge the week in Reports, not one day — daily totals naturally swing around the target.",
      "Tick medicines off as you take them, and follow your doctor over the food guide if they ever disagree.",
    ],
  },
  "image-resizer": {
    about:
      "This resizer changes a photo's pixel dimensions to an exact width and height — for form uploads that demand a specific size, profile pictures, or shrinking a large phone photo before sending it. Keep the aspect ratio locked to preserve the photo's shape, or unlock it when a form insists on exact dimensions. It scales the whole photo rather than cropping it, and the work happens on a canvas inside your browser, so the photo is never uploaded.",
    tips: [
      "For forms, match the exact pixel size requested and keep the aspect ratio locked unless told otherwise.",
      "Shrinking is safe; enlarging beyond the original size softens detail that was never captured.",
      "Choose PNG for graphics and transparency, JPG for smallest photo files, WebP for a modern middle ground.",
    ],
    faq: [
      { q: "What is the maximum size?", a: "8000 pixels on a side. A larger original is set to that limit, and the tool tells you when it has done so." },
    ],
  },
  "image-compressor": {
    about:
      "This compressor shrinks a photo's file size — the megabytes, not the dimensions — so it fits WhatsApp, email and form upload limits. You pick a quality level and download format, and the tool reports the new size and the percentage saved before you commit. Lower quality trades fine detail for size; for most photos a moderate setting is visually indistinguishable at a fraction of the original file size, and everything runs in your browser.",
    tips: [
      "Start near 70% quality for photos; go lower only if a size limit still blocks the upload.",
      "If the result is larger than the original, switch format to JPG or WebP or lower the quality.",
      "Compress a copy and keep your original photo untouched for printing or editing later.",
    ],
    faq: [
      { q: "Does compression change the photo's dimensions?", a: "No — width and height stay the same; only the file size changes. Use the Image Resizer when you need different pixel dimensions." },
    ],
  },
  "password-generator": {
    about:
      "This generator creates strong random passwords in your browser using the Web Crypto secure random generator — the same source browsers use for security-critical randomness, not a predictable pseudo-random function. You choose the length and which character types to include, and the strength indicator counts both length and variety, because a long password mixing cases, digits and symbols resists guessing far better than a short clever one. Nothing is saved or sent anywhere.",
    tips: [
      "Use at least 16 characters where the site allows it, and a unique password for every account.",
      "Copy the password straight into a password manager; once you leave the page it is gone.",
      "If a site rejects symbols, turn symbols off and add length instead to keep strength up.",
    ],
    faq: [
      { q: "Why is length more important than complexity?", a: "Every extra character multiplies the combinations an attacker must try. A long password with mixed types grows that number fastest, which is what the strength indicator rewards." },
    ],
  },
  "jwt-secret-generator": {
    about:
      "This generator creates signing secrets for JWTs (JSON Web Tokens) and similar keys, in the format your stack expects: Base64URL, Hex or Base64 from a chosen number of random bytes, or a custom password with optional exclusion of look-alike characters. Randomness comes from the Web Crypto secure generator in your browser. For HS256 signing, 32 bytes (256 bits) is the usual minimum, matching the hash output size; longer secrets add margin for other algorithms and future needs.",
    tips: [
      "Use at least 32 bytes for HS256, and a different secret for every environment — development, staging, production.",
      "Copy the ready-made .env line, store it in your platform's secret settings, and never commit it to git.",
      "Rotating a secret invalidates tokens signed with the old one — plan the changeover for your users.",
    ],
    faq: [
      { q: "Which format should I choose?", a: "Base64URL is the usual JWT secret format and is safe in URLs and environment files. Choose Hex or Base64 only if your library or platform specifically expects them." },
      { q: "How long should my secret be?", a: "32 bytes (256 bits) or more for HS256 signing. Shorter secrets can be brute-forced offline once an attacker holds a signed token." },
      { q: "Is the secret sent anywhere?", a: "No. It is generated in your browser and never saved or transmitted. Copy it before leaving the page, and never share a real secret in chat or code." },
      { q: "What if my secret leaks?", a: "Generate a new one and redeploy immediately. Tokens signed with the leaked secret should be treated as forgeable until they expire or are revoked." },
    ],
  },
  "unit-converter": {
    about:
      "This converter handles the three unit families people meet daily — length (metres, kilometres, centimetres, millimetres, feet, inches, miles), weight (kilograms, grams, pounds, ounces, tonnes) and temperature (Celsius, Fahrenheit, Kelvin) — using exact international conversion factors, such as 0.3048 metres per foot and 0.45359237 kilograms per pound. Type a value, pick the units, and the answer updates instantly in your browser, rounded for display.",
    tips: [
      "Check the direction before copying: feet-to-metres and metres-to-feet differ by more than a factor of three.",
      "Temperature is not a simple multiplier — 0 °C is 32 °F — so never scale temperatures by hand.",
      "For cooking and luggage, remember 1 kg is about 2.2 pounds and 1 inch is exactly 2.54 cm.",
      "Convert once, at the end: chained conversions with rounded intermediate values accumulate error.",
    ],
    faq: [
      { q: "How exact are the conversions?", a: "Factors are the exact defined values (a foot is exactly 0.3048 m, a pound exactly 0.45359237 kg). Only the displayed result is rounded." },
      { q: "Why is 5 feet about 1.52 metres?", a: "5 × 0.3048 = 1.524 metres. Likewise 10 kg × 2.20462 ≈ 22 pounds. The converter applies the same arithmetic instantly in either direction." },
      { q: "Does it convert volume or area?", a: "Not currently — length, weight and temperature only. Converting those three exactly is the tool's whole job." },
      { q: "Can I convert negative temperatures?", a: "Yes. For example −40 is the famous crossover where Celsius and Fahrenheit agree: −40 °C equals −40 °F." },
    ],
  },
  "age-calculator": {
    about:
      "This calculator gives your exact age in years, months and days from your date of birth, plus total days lived and the countdown to your next birthday. It counts whole calendar days, borrowing days from the previous month exactly as age is reckoned on documents, so the result matches how officials and forms compute age. The calculation uses today's date on your device and runs entirely in your browser — your date of birth is never sent anywhere.",
    tips: [
      "For forms asking age at a specific date, note that this tool computes age today; adjust mentally for past or future dates.",
      "Check the date format your device shows — day and month swapped is the commonest wrong answer.",
      "Total days lived is a fun milestone check: 10,000 days falls a few months after your 27th birthday.",
    ],
    faq: [
      { q: "How is the exact age calculated?", a: "Years, then months, then days are subtracted calendar-style, borrowing days from the previous month when needed — the same method used on official documents." },
      { q: "What about leap-day birthdays?", a: "People born on 29 February are handled by ordinary calendar arithmetic; in non-leap years the next-birthday countdown targets the same month and day the calendar provides." },
      { q: "Is my date of birth stored?", a: "No. It is used for the calculation in your browser only and is not saved or transmitted." },
      { q: "Why might another calculator differ by a day?", a: "Some count the birth day itself or use time-of-day. This tool counts whole calendar days from the date entered, so results can differ by one from time-based counters." },
    ],
  },
  "word-counter": {
    about:
      "This counter analyses text as you type or paste: words, characters with and without spaces, sentences, paragraphs and estimated reading time at about 200 words per minute. It is built for essay limits, application answers, social posts and any writing with a word budget — paste a draft and watch the count respond as you trim. Your text stays in your browser; nothing is uploaded, which matters for unpublished work.",
    tips: [
      "Check whether your limit counts words or characters — applications often cap characters including spaces.",
      "Reading time assumes roughly 200 words per minute; technical text reads slower, so allow margin.",
      "Trim by cutting whole weak sentences first; the live count shows the saving immediately.",
    ],
    faq: [
      { q: "How are words counted?", a: "Sequences separated by whitespace count as words, the standard method. Hyphenated compounds count as one word, and numbers count as words too." },
      { q: "How are sentences counted?", a: "By sentence-ending punctuation — full stops, question marks and exclamation marks. Abbreviations like “e.g.” can inflate the count slightly." },
      { q: "Is my text uploaded or saved?", a: "No. Counting happens in your browser as you type, and clearing or closing the page removes the text." },
      { q: "Why does my word processor disagree?", a: "Processors differ on hyphenated words, numbers and text in headers or footnotes. Small differences are normal; leave a margin under strict limits." },
    ],
  },
  "magnifier": {
    about:
      "This magnifier has two modes for small print. Upload a photo — a medicine label, receipt, document or screenshot — and move a round lens over it at 2× to 6× zoom with adjustable lens size to inspect fine detail. Or paste small text and read it back in huge, high-contrast letters with size, bold and contrast controls, including a yellow-on-black option many low-vision readers prefer. Photos and text stay in your browser.",
    tips: [
      "Start at 3× zoom with the medium lens; higher zoom shows less context around each word.",
      "For reading long text, paste it into the text mode instead of chasing a lens across a photo.",
      "Try the contrast options — yellow on black or white on black often beats standard black on white.",
    ],
    faq: [
      { q: "Can it sharpen a blurry photo?", a: "No. The lens enlarges detail already in the photo; it cannot invent detail the camera never captured. A closer, steadier retake helps more." },
      { q: "Does it work with touch?", a: "Yes — move your finger over the photo and the lens follows, just as it follows a mouse on a computer." },
      { q: "Is my photo uploaded?", a: "No. The image is displayed from your device inside your browser and is never sent to a server." },
      { q: "Which mode for a medicine label?", a: "Photo mode with the lens for the printed label itself; text mode if you can copy the dosage text from somewhere and want it as large as possible." },
    ],
  },
  "math-equation-editor": {
    about:
      "This editor builds mathematical equations visually — fractions, roots, integrals, matrices and symbols placed by clicking, MathType-style, with no LaTeX required — then copies them into Microsoft Word as real editable equations, or downloads PNG, SVG, PDF and Word files. It serves students, teachers and researchers who need assignment-ready mathematics without learning typesetting code, and everything, including your saved equations, stays in your browser.",
    tips: [
      "Start from a Quick Template for standard forms like the quadratic formula, then edit the parts.",
      "If Word pastes as text, use the Download Word (.docx) route — it always holds a native editable equation.",
      "For Google Docs, insert the PNG image, since Docs does not accept pasted equations.",
    ],
  },
  "pdf-editor": {
    about:
      "This editor reads and edits PDFs entirely in your browser: page-by-page reading with zoom and find-text, click-to-retype text editing, highlighting and annotation, form filling, signatures, and page tools to merge, split, crop, rotate and reorder — then downloads a new PDF with no watermark and no account. Files are processed on your device and never uploaded, which makes it suitable for assignments and personal documents alike.",
    tips: [
      "Remember edits cover the old line with white and type on top — PDFs cannot reflow text like Word.",
      "Tick Extract on chosen pages to download just those pages as a separate PDF.",
      "Very large files, over roughly 25 MB or 100 pages, may be slow on a phone; a computer handles them better.",
    ],
  },
};
