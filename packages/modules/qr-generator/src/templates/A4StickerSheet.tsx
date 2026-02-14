import React from "react";
export const A4StickerSheet = (props: any) => {
    // Logic for A4 grid
    return (
        <div style={{ width: '210mm', height: '297mm', display: 'flex', flexWrap: 'wrap' }}>
            {props.products.map((p: any, i: number) => (
                <div key={i} style={{ width: '33.3%', height: 'auto', padding: '10px', border: '1px dashed #ccc' }}>
                    {/* Individual sticker content */}
                </div>
            ))}
        </div>
    );
};
