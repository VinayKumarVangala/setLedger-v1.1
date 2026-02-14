import React from "react";
export const Thermal80mm = (props: any) => {
    return (
        <div style={{ width: '80mm', padding: '10px', pageBreakAfter: 'always' }}>
            <h3>{props.productName}</h3>
            {props.qrDataURI && <img src={props.qrDataURI} alt="QR" style={{ width: '60mm', height: '60mm' }} />}
            <p>Price: {props.price}</p>
            <p>{props.sku}</p>
        </div>
    );
};
