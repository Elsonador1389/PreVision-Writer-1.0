import { PAGE_DIMENSIONS, inchesToPx } from "@/lib/screenplay-formatting";

interface PageCanvasProps {
  children: React.ReactNode;
  pageNumber?: number;
}

export function PageCanvas({ children, pageNumber = 1 }: PageCanvasProps) {
  const pageWidth = inchesToPx(PAGE_DIMENSIONS.width);
  const pageHeight = inchesToPx(PAGE_DIMENSIONS.height);
  const marginTop = inchesToPx(PAGE_DIMENSIONS.marginTop);
  const marginBottom = inchesToPx(PAGE_DIMENSIONS.marginBottom);
  const marginLeft = inchesToPx(PAGE_DIMENSIONS.marginLeft);
  const marginRight = inchesToPx(PAGE_DIMENSIONS.marginRight);

  return (
    <div 
      className="screenplay-page bg-white dark:bg-gray-900 shadow-lg mx-auto my-8"
      style={{
        width: `${pageWidth}px`,
        minHeight: `${pageHeight}px`,
        paddingTop: `${marginTop}px`,
        paddingBottom: `${marginBottom}px`,
        paddingLeft: `${marginLeft}px`,
        paddingRight: `${marginRight}px`,
        fontFamily: "'Courier Prime', monospace",
        fontSize: '12pt',
        lineHeight: '1',
        color: 'black',
      }}
      data-testid={`screenplay-page-${pageNumber}`}
    >
      {/* Page number in top right corner */}
      {pageNumber > 1 && (
        <div 
          className="absolute"
          style={{
            top: `${inchesToPx(0.5)}px`,
            right: `${marginRight}px`,
            fontSize: '12pt',
          }}
        >
          {pageNumber}.
        </div>
      )}
      
      {children}
    </div>
  );
}
