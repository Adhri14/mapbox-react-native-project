import * as React from 'react';

declare module '*.png' {
    const content: any;
    export default content;
}

declare module '*.jpg' {
    const content: any;
    export default content;
}

declare module '*.jpeg' {
    const content: any;
    export default content;
}

declare module '*.gif' {
    const content: any;
    export default content;
}

// Optionally add more image types if needed.
declare module '*.bmp' {
    const content: any;
    export default content;
}

declare module '*.svg' {
    export const ReactComponent: React.FunctionComponent<React.SVGProps<SVGSVGElement>>;
    const src: string;
    export default src;
}