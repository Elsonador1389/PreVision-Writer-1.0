import type { ScreenplayElement } from "@shared/schema";

interface ProjectData {
  title: string;
  author: string;
  contact: string;
}

// Export to Final Draft XML (.fdx) - simplified version
export function exportToFDX(elements: ScreenplayElement[], projectInfo: ProjectData): string {
  let fdx = `<?xml version="1.0" encoding="UTF-8"?>
<FinalDraft DocumentType="Script" Template="No" Version="1">
  <Content>
    <Paragraph Type="Title">
      <Text>${escapeXml(projectInfo.title)}</Text>
    </Paragraph>
    <Paragraph Type="Author">
      <Text>Written by</Text>
    </Paragraph>
    <Paragraph Type="Author">
      <Text>${escapeXml(projectInfo.author)}</Text>
    </Paragraph>
    <Paragraph Type="Contact">
      <Text>${escapeXml(projectInfo.contact)}</Text>
    </Paragraph>
`;

  elements.forEach(el => {
    const fdxType = mapElementToFDX(el.type);
    fdx += `    <Paragraph Type="${fdxType}">
      <Text>${escapeXml(el.content)}</Text>
    </Paragraph>
`;
  });

  fdx += `  </Content>
</FinalDraft>`;

  return fdx;
}

function mapElementToFDX(type: string): string {
  const map: Record<string, string> = {
    scene_heading: 'Scene Heading',
    action: 'Action',
    character: 'Character',
    dialogue: 'Dialogue',
    parenthetical: 'Parenthetical',
    transition: 'Transition',
    shot: 'Shot',
  };
  return map[type] || 'Action';
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Export to PDF (simplified - generates HTML for print)
export function exportToPDFPreview(elements: ScreenplayElement[], projectInfo: ProjectData): string {
  let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${projectInfo.title}</title>
  <style>
    @page {
      size: letter;
      margin: 1in 1in 1in 1.5in;
    }
    @media print {
      body { margin: 0; }
      .page-break { page-break-after: always; }
    }
    body {
      font-family: 'Courier Prime', 'Courier New', monospace;
      font-size: 12pt;
      line-height: 1.5;
      max-width: 8.5in;
      margin: 0 auto;
      padding: 1in;
    }
    .title-page {
      height: 11in;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
    }
    .title { font-size: 14pt; font-weight: bold; text-transform: uppercase; margin-bottom: 3in; }
    .author { margin-top: 1em; }
    .contact { position: absolute; bottom: 1in; right: 1in; font-size: 10pt; }
    .scene-heading { font-weight: bold; text-transform: uppercase; margin: 12pt 0; }
    .action { margin: 12pt 0; }
    .character { margin: 6pt 0 6pt 3.7in; text-transform: uppercase; }
    .dialogue { margin: 0 2.5in 12pt 2.5in; }
    .parenthetical { margin: -6pt 2.5in 6pt 3.1in; font-style: italic; }
    .transition { text-align: right; margin: 12pt 1in 12pt 6in; text-transform: uppercase; }
    .shot { font-weight: bold; text-transform: uppercase; margin: 12pt 0; }
    .footer { position: fixed; bottom: 0.5in; right: 1in; font-size: 8pt; color: #999; }
  </style>
</head>
<body>
  <div class="footer">Proudly made with PreVision Writer</div>
  <div class="title-page">
    <div class="title">${projectInfo.title}</div>
    <div class="author">Written by<br>${projectInfo.author}</div>
    <div class="contact">${projectInfo.contact}</div>
  </div>
  <div class="page-break"></div>
`;

  elements.forEach(el => {
    html += `  <div class="${el.type.replace('_', '-')}">${escapeHtml(el.content)}</div>\n`;
  });

  html += `</body>
</html>`;

  return html;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Import from Fountain format
export function importFromFountain(content: string): ScreenplayElement[] {
  const lines = content.split('\n');
  const elements: ScreenplayElement[] = [];
  let id = 1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    if (!trimmed) continue;

    // Title page metadata - skip
    if (trimmed.startsWith('Title:') || trimmed.startsWith('Author:') || trimmed.startsWith('Contact:')) {
      continue;
    }

    // Scene heading
    if (trimmed.match(/^(INT|EXT|INT\.\/EXT|I\/E)[\.\s]/i)) {
      elements.push({
        id: `import-${id++}`,
        type: 'scene_heading',
        content: trimmed.toUpperCase(),
      });
    }
    // Transition
    else if (trimmed.startsWith('>')) {
      elements.push({
        id: `import-${id++}`,
        type: 'transition',
        content: trimmed.substring(1).trim().toUpperCase(),
      });
    }
    // Character (all caps)
    else if (trimmed === trimmed.toUpperCase() && trimmed.length < 50 && !trimmed.match(/[\.\,]/)) {
      elements.push({
        id: `import-${id++}`,
        type: 'character',
        content: trimmed,
      });
    }
    // Parenthetical
    else if (trimmed.startsWith('(') && trimmed.endsWith(')')) {
      elements.push({
        id: `import-${id++}`,
        type: 'parenthetical',
        content: trimmed,
      });
    }
    // Everything else is action or dialogue (context-dependent)
    else {
      const lastElement = elements[elements.length - 1];
      const isDialogue = lastElement?.type === 'character' || lastElement?.type === 'parenthetical';
      
      elements.push({
        id: `import-${id++}`,
        type: isDialogue ? 'dialogue' : 'action',
        content: trimmed,
      });
    }
  }

  return elements;
}

// Import from plain text
export function importFromTXT(content: string): ScreenplayElement[] {
  return importFromFountain(content); // Same logic
}

// Import from Final Draft FDX
export function importFromFDX(content: string): ScreenplayElement[] {
  const elements: ScreenplayElement[] = [];
  let id = 1;

  const unescapeXML = (str: string) => {
    return str
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'");
  };

  const paragraphRegex = /<Paragraph[^>]*Type="([^"]*)"[^>]*>(.*?)<\/Paragraph>/g;
  let match;

  while ((match = paragraphRegex.exec(content)) !== null) {
    const type = match[1];
    const paragraphContent = match[2];

    const textMatch = paragraphContent.match(/<Text>(.*?)<\/Text>/);
    if (!textMatch) continue;

    const text = unescapeXML(textMatch[1].trim());
    if (!text) continue;

    const typeMap: Record<string, 'scene_heading' | 'action' | 'character' | 'dialogue' | 'parenthetical' | 'transition' | 'shot'> = {
      'Scene Heading': 'scene_heading',
      'Action': 'action',
      'Character': 'character',
      'Dialogue': 'dialogue',
      'Parenthetical': 'parenthetical',
      'Transition': 'transition',
      'Shot': 'shot'
    };

    const elementType = typeMap[type] || 'action';

    elements.push({
      id: `import-${id++}`,
      type: elementType,
      content: text,
    });
  }

  return elements;
}
