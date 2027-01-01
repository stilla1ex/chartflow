import { z } from 'zod';
export declare const SignUpSchema: z.ZodObject<{
    fullName: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
    workspace: z.ZodString;
    terms: z.ZodLiteral<true>;
    tips: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    fullName: string;
    email: string;
    password: string;
    workspace: string;
    terms: true;
    tips: boolean;
}, {
    fullName: string;
    email: string;
    password: string;
    workspace: string;
    terms: true;
    tips?: boolean | undefined;
}>;
export type SignUpInput = z.infer<typeof SignUpSchema>;
export declare const SignInSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    keepSigned: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
    keepSigned: boolean;
}, {
    email: string;
    password: string;
    keepSigned?: boolean | undefined;
}>;
export type SignInInput = z.infer<typeof SignInSchema>;
export declare const ForgotPasswordSchema: z.ZodObject<{
    email: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
}, {
    email: string;
}>;
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;
export declare const ResetPasswordSchema: z.ZodObject<{
    token: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    password: string;
    token: string;
}, {
    password: string;
    token: string;
}>;
export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
export declare const ErrorResponseSchema: z.ZodObject<{
    error: z.ZodString;
    message: z.ZodString;
    code: z.ZodOptional<z.ZodString>;
    details: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    message: string;
    error: string;
    code?: string | undefined;
    details?: Record<string, string> | undefined;
}, {
    message: string;
    error: string;
    code?: string | undefined;
    details?: Record<string, string> | undefined;
}>;
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
export declare const SuccessResponseSchema: z.ZodObject<{
    success: z.ZodLiteral<true>;
    data: z.ZodOptional<z.ZodAny>;
}, "strip", z.ZodTypeAny, {
    success: true;
    data?: any;
}, {
    success: true;
    data?: any;
}>;
export declare const SessionResponseSchema: z.ZodObject<{
    success: z.ZodLiteral<true>;
    data: z.ZodObject<{
        id: z.ZodString;
        userId: z.ZodString;
        workspaceId: z.ZodString;
        user: z.ZodObject<{
            id: z.ZodString;
            email: z.ZodString;
            displayName: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            email: string;
            id: string;
            displayName: string;
        }, {
            email: string;
            id: string;
            displayName: string;
        }>;
        workspace: z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            id: string;
            name: string;
        }, {
            id: string;
            name: string;
        }>;
    }, "strip", z.ZodTypeAny, {
        workspace: {
            id: string;
            name: string;
        };
        id: string;
        userId: string;
        workspaceId: string;
        user: {
            email: string;
            id: string;
            displayName: string;
        };
    }, {
        workspace: {
            id: string;
            name: string;
        };
        id: string;
        userId: string;
        workspaceId: string;
        user: {
            email: string;
            id: string;
            displayName: string;
        };
    }>;
}, "strip", z.ZodTypeAny, {
    success: true;
    data: {
        workspace: {
            id: string;
            name: string;
        };
        id: string;
        userId: string;
        workspaceId: string;
        user: {
            email: string;
            id: string;
            displayName: string;
        };
    };
}, {
    success: true;
    data: {
        workspace: {
            id: string;
            name: string;
        };
        id: string;
        userId: string;
        workspaceId: string;
        user: {
            email: string;
            id: string;
            displayName: string;
        };
    };
}>;
export type SessionResponse = z.infer<typeof SessionResponseSchema>;
export declare const SceneDocumentSchema: z.ZodEffects<z.ZodEffects<z.ZodObject<{
    schemaVersion: z.ZodLiteral<1>;
    id: z.ZodString;
    projectId: z.ZodString;
    canvas: z.ZodObject<{
        width: z.ZodNumber;
        height: z.ZodNumber;
        aspectRatio: z.ZodEnum<["16:9", "9:16", "1:1", "4:5", "custom"]>;
    }, "strip", z.ZodTypeAny, {
        height: number;
        width: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    }, {
        height: number;
        width: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    }>;
    fps: z.ZodNumber;
    duration: z.ZodNumber;
    candles: z.ZodArray<z.ZodEffects<z.ZodEffects<z.ZodObject<{
        id: z.ZodString;
        open: z.ZodNumber;
        high: z.ZodNumber;
        low: z.ZodNumber;
        close: z.ZodNumber;
        start: z.ZodNumber;
        duration: z.ZodNumber;
        colors: z.ZodObject<{
            wick: z.ZodString;
            body: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            wick: string;
            body: string;
        }, {
            wick: string;
            body: string;
        }>;
        wickThickness: z.ZodOptional<z.ZodNumber>;
        wickOpacity: z.ZodOptional<z.ZodNumber>;
        animation: z.ZodOptional<z.ZodObject<{
            enabled: z.ZodBoolean;
            duration: z.ZodOptional<z.ZodNumber>;
            delay: z.ZodOptional<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        }, {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }, {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }>, {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }, {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }>, {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }, {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }>, "many">;
    drawings: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<["trendline", "hline", "vline", "rectangle", "arrow", "circle", "path", "text", "fib", "wave"]>;
        color: z.ZodString;
        borderWidth: z.ZodNumber;
        opacity: z.ZodNumber;
        content: z.ZodOptional<z.ZodString>;
        price: z.ZodOptional<z.ZodNumber>;
        startPrice: z.ZodOptional<z.ZodNumber>;
        endPrice: z.ZodOptional<z.ZodNumber>;
        highPrice: z.ZodOptional<z.ZodNumber>;
        lowPrice: z.ZodOptional<z.ZodNumber>;
        startTime: z.ZodOptional<z.ZodNumber>;
        endTime: z.ZodOptional<z.ZodNumber>;
        animationStartTime: z.ZodOptional<z.ZodNumber>;
        animationDuration: z.ZodOptional<z.ZodNumber>;
        x: z.ZodOptional<z.ZodNumber>;
        y: z.ZodOptional<z.ZodNumber>;
        width: z.ZodOptional<z.ZodNumber>;
        height: z.ZodOptional<z.ZodNumber>;
        rotation: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        opacity: number;
        type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
        id: string;
        color: string;
        borderWidth: number;
        x?: number | undefined;
        y?: number | undefined;
        rotation?: number | undefined;
        height?: number | undefined;
        width?: number | undefined;
        content?: string | undefined;
        price?: number | undefined;
        startPrice?: number | undefined;
        endPrice?: number | undefined;
        highPrice?: number | undefined;
        lowPrice?: number | undefined;
        startTime?: number | undefined;
        endTime?: number | undefined;
        animationStartTime?: number | undefined;
        animationDuration?: number | undefined;
    }, {
        opacity: number;
        type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
        id: string;
        color: string;
        borderWidth: number;
        x?: number | undefined;
        y?: number | undefined;
        rotation?: number | undefined;
        height?: number | undefined;
        width?: number | undefined;
        content?: string | undefined;
        price?: number | undefined;
        startPrice?: number | undefined;
        endPrice?: number | undefined;
        highPrice?: number | undefined;
        lowPrice?: number | undefined;
        startTime?: number | undefined;
        endTime?: number | undefined;
        animationStartTime?: number | undefined;
        animationDuration?: number | undefined;
    }>, "many">;
    annotations: z.ZodArray<z.ZodEffects<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<["fvg", "orderblock", "liquidity", "bos", "mss", "structure"]>;
        startCandleIndex: z.ZodNumber;
        endCandleIndex: z.ZodNumber;
        highPrice: z.ZodNumber;
        lowPrice: z.ZodNumber;
        color: z.ZodString;
        label: z.ZodOptional<z.ZodString>;
        direction: z.ZodOptional<z.ZodEnum<["bullish", "bearish"]>>;
    }, "strip", z.ZodTypeAny, {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }, {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }>, {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }, {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }>, "many">;
    cameraKeyframes: z.ZodArray<z.ZodObject<{
        time: z.ZodNumber;
        zoom: z.ZodNumber;
        x: z.ZodNumber;
        y: z.ZodNumber;
        easing: z.ZodDefault<z.ZodEnum<["linear", "easeIn", "easeOut", "easeInOut"]>>;
    }, "strip", z.ZodTypeAny, {
        x: number;
        y: number;
        time: number;
        zoom: number;
        easing: "linear" | "easeIn" | "easeOut" | "easeInOut";
    }, {
        x: number;
        y: number;
        time: number;
        zoom: number;
        easing?: "linear" | "easeIn" | "easeOut" | "easeInOut" | undefined;
    }>, "many">;
    timelineTracks: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        objectId: z.ZodString;
        objectName: z.ZodString;
        clips: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            trackId: z.ZodString;
            objectId: z.ZodString;
            startTime: z.ZodNumber;
            duration: z.ZodNumber;
            property: z.ZodEnum<["opacity", "scale", "x", "y", "rotation", "height", "width", "scaleX", "scaleY"]>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }, {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }>, "many">;
        locked: z.ZodDefault<z.ZodBoolean>;
        visible: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        objectId: string;
        objectName: string;
        clips: {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }[];
        locked: boolean;
        visible: boolean;
    }, {
        id: string;
        objectId: string;
        objectName: string;
        clips: {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }[];
        locked?: boolean | undefined;
        visible?: boolean | undefined;
    }>, "many">;
    exportSettings: z.ZodObject<{
        format: z.ZodEnum<["mp4", "gif", "png", "png-sequence"]>;
        quality: z.ZodEnum<["low", "medium", "high", "4k"]>;
        fps: z.ZodEffects<z.ZodEnum<["24", "30", "50", "60"]>, number, "24" | "30" | "50" | "60">;
        bitrate: z.ZodOptional<z.ZodNumber>;
        aspectRatio: z.ZodEnum<["16:9", "9:16", "1:1", "4:5", "custom"]>;
    }, "strip", z.ZodTypeAny, {
        format: "mp4" | "gif" | "png" | "png-sequence";
        quality: "low" | "medium" | "high" | "4k";
        fps: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        bitrate?: number | undefined;
    }, {
        format: "mp4" | "gif" | "png" | "png-sequence";
        quality: "low" | "medium" | "high" | "4k";
        fps: "24" | "30" | "50" | "60";
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        bitrate?: number | undefined;
    }>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    duration: number;
    fps: number;
    schemaVersion: 1;
    projectId: string;
    canvas: {
        height: number;
        width: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    };
    candles: {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }[];
    drawings: {
        opacity: number;
        type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
        id: string;
        color: string;
        borderWidth: number;
        x?: number | undefined;
        y?: number | undefined;
        rotation?: number | undefined;
        height?: number | undefined;
        width?: number | undefined;
        content?: string | undefined;
        price?: number | undefined;
        startPrice?: number | undefined;
        endPrice?: number | undefined;
        highPrice?: number | undefined;
        lowPrice?: number | undefined;
        startTime?: number | undefined;
        endTime?: number | undefined;
        animationStartTime?: number | undefined;
        animationDuration?: number | undefined;
    }[];
    annotations: {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }[];
    cameraKeyframes: {
        x: number;
        y: number;
        time: number;
        zoom: number;
        easing: "linear" | "easeIn" | "easeOut" | "easeInOut";
    }[];
    timelineTracks: {
        id: string;
        objectId: string;
        objectName: string;
        clips: {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }[];
        locked: boolean;
        visible: boolean;
    }[];
    exportSettings: {
        format: "mp4" | "gif" | "png" | "png-sequence";
        quality: "low" | "medium" | "high" | "4k";
        fps: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        bitrate?: number | undefined;
    };
    createdAt: string;
    updatedAt: string;
}, {
    id: string;
    duration: number;
    fps: number;
    schemaVersion: 1;
    projectId: string;
    canvas: {
        height: number;
        width: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    };
    candles: {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }[];
    drawings: {
        opacity: number;
        type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
        id: string;
        color: string;
        borderWidth: number;
        x?: number | undefined;
        y?: number | undefined;
        rotation?: number | undefined;
        height?: number | undefined;
        width?: number | undefined;
        content?: string | undefined;
        price?: number | undefined;
        startPrice?: number | undefined;
        endPrice?: number | undefined;
        highPrice?: number | undefined;
        lowPrice?: number | undefined;
        startTime?: number | undefined;
        endTime?: number | undefined;
        animationStartTime?: number | undefined;
        animationDuration?: number | undefined;
    }[];
    annotations: {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }[];
    cameraKeyframes: {
        x: number;
        y: number;
        time: number;
        zoom: number;
        easing?: "linear" | "easeIn" | "easeOut" | "easeInOut" | undefined;
    }[];
    timelineTracks: {
        id: string;
        objectId: string;
        objectName: string;
        clips: {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }[];
        locked?: boolean | undefined;
        visible?: boolean | undefined;
    }[];
    exportSettings: {
        format: "mp4" | "gif" | "png" | "png-sequence";
        quality: "low" | "medium" | "high" | "4k";
        fps: "24" | "30" | "50" | "60";
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        bitrate?: number | undefined;
    };
    createdAt: string;
    updatedAt: string;
}>, {
    id: string;
    duration: number;
    fps: number;
    schemaVersion: 1;
    projectId: string;
    canvas: {
        height: number;
        width: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    };
    candles: {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }[];
    drawings: {
        opacity: number;
        type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
        id: string;
        color: string;
        borderWidth: number;
        x?: number | undefined;
        y?: number | undefined;
        rotation?: number | undefined;
        height?: number | undefined;
        width?: number | undefined;
        content?: string | undefined;
        price?: number | undefined;
        startPrice?: number | undefined;
        endPrice?: number | undefined;
        highPrice?: number | undefined;
        lowPrice?: number | undefined;
        startTime?: number | undefined;
        endTime?: number | undefined;
        animationStartTime?: number | undefined;
        animationDuration?: number | undefined;
    }[];
    annotations: {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }[];
    cameraKeyframes: {
        x: number;
        y: number;
        time: number;
        zoom: number;
        easing: "linear" | "easeIn" | "easeOut" | "easeInOut";
    }[];
    timelineTracks: {
        id: string;
        objectId: string;
        objectName: string;
        clips: {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }[];
        locked: boolean;
        visible: boolean;
    }[];
    exportSettings: {
        format: "mp4" | "gif" | "png" | "png-sequence";
        quality: "low" | "medium" | "high" | "4k";
        fps: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        bitrate?: number | undefined;
    };
    createdAt: string;
    updatedAt: string;
}, {
    id: string;
    duration: number;
    fps: number;
    schemaVersion: 1;
    projectId: string;
    canvas: {
        height: number;
        width: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    };
    candles: {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }[];
    drawings: {
        opacity: number;
        type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
        id: string;
        color: string;
        borderWidth: number;
        x?: number | undefined;
        y?: number | undefined;
        rotation?: number | undefined;
        height?: number | undefined;
        width?: number | undefined;
        content?: string | undefined;
        price?: number | undefined;
        startPrice?: number | undefined;
        endPrice?: number | undefined;
        highPrice?: number | undefined;
        lowPrice?: number | undefined;
        startTime?: number | undefined;
        endTime?: number | undefined;
        animationStartTime?: number | undefined;
        animationDuration?: number | undefined;
    }[];
    annotations: {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }[];
    cameraKeyframes: {
        x: number;
        y: number;
        time: number;
        zoom: number;
        easing?: "linear" | "easeIn" | "easeOut" | "easeInOut" | undefined;
    }[];
    timelineTracks: {
        id: string;
        objectId: string;
        objectName: string;
        clips: {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }[];
        locked?: boolean | undefined;
        visible?: boolean | undefined;
    }[];
    exportSettings: {
        format: "mp4" | "gif" | "png" | "png-sequence";
        quality: "low" | "medium" | "high" | "4k";
        fps: "24" | "30" | "50" | "60";
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        bitrate?: number | undefined;
    };
    createdAt: string;
    updatedAt: string;
}>, {
    id: string;
    duration: number;
    fps: number;
    schemaVersion: 1;
    projectId: string;
    canvas: {
        height: number;
        width: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    };
    candles: {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }[];
    drawings: {
        opacity: number;
        type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
        id: string;
        color: string;
        borderWidth: number;
        x?: number | undefined;
        y?: number | undefined;
        rotation?: number | undefined;
        height?: number | undefined;
        width?: number | undefined;
        content?: string | undefined;
        price?: number | undefined;
        startPrice?: number | undefined;
        endPrice?: number | undefined;
        highPrice?: number | undefined;
        lowPrice?: number | undefined;
        startTime?: number | undefined;
        endTime?: number | undefined;
        animationStartTime?: number | undefined;
        animationDuration?: number | undefined;
    }[];
    annotations: {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }[];
    cameraKeyframes: {
        x: number;
        y: number;
        time: number;
        zoom: number;
        easing: "linear" | "easeIn" | "easeOut" | "easeInOut";
    }[];
    timelineTracks: {
        id: string;
        objectId: string;
        objectName: string;
        clips: {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }[];
        locked: boolean;
        visible: boolean;
    }[];
    exportSettings: {
        format: "mp4" | "gif" | "png" | "png-sequence";
        quality: "low" | "medium" | "high" | "4k";
        fps: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        bitrate?: number | undefined;
    };
    createdAt: string;
    updatedAt: string;
}, {
    id: string;
    duration: number;
    fps: number;
    schemaVersion: 1;
    projectId: string;
    canvas: {
        height: number;
        width: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    };
    candles: {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }[];
    drawings: {
        opacity: number;
        type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
        id: string;
        color: string;
        borderWidth: number;
        x?: number | undefined;
        y?: number | undefined;
        rotation?: number | undefined;
        height?: number | undefined;
        width?: number | undefined;
        content?: string | undefined;
        price?: number | undefined;
        startPrice?: number | undefined;
        endPrice?: number | undefined;
        highPrice?: number | undefined;
        lowPrice?: number | undefined;
        startTime?: number | undefined;
        endTime?: number | undefined;
        animationStartTime?: number | undefined;
        animationDuration?: number | undefined;
    }[];
    annotations: {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }[];
    cameraKeyframes: {
        x: number;
        y: number;
        time: number;
        zoom: number;
        easing?: "linear" | "easeIn" | "easeOut" | "easeInOut" | undefined;
    }[];
    timelineTracks: {
        id: string;
        objectId: string;
        objectName: string;
        clips: {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }[];
        locked?: boolean | undefined;
        visible?: boolean | undefined;
    }[];
    exportSettings: {
        format: "mp4" | "gif" | "png" | "png-sequence";
        quality: "low" | "medium" | "high" | "4k";
        fps: "24" | "30" | "50" | "60";
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        bitrate?: number | undefined;
    };
    createdAt: string;
    updatedAt: string;
}>;
export type SceneDocumentType = z.infer<typeof SceneDocumentSchema>;
export declare const CreateSceneDocumentInputSchema: z.ZodObject<{
    schemaVersion: z.ZodLiteral<1>;
    id: z.ZodString;
    projectId: z.ZodString;
    canvas: z.ZodObject<{
        width: z.ZodNumber;
        height: z.ZodNumber;
        aspectRatio: z.ZodEnum<["16:9", "9:16", "1:1", "4:5", "custom"]>;
    }, "strip", z.ZodTypeAny, {
        height: number;
        width: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    }, {
        height: number;
        width: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    }>;
    fps: z.ZodNumber;
    duration: z.ZodNumber;
    candles: z.ZodArray<z.ZodEffects<z.ZodEffects<z.ZodObject<{
        id: z.ZodString;
        open: z.ZodNumber;
        high: z.ZodNumber;
        low: z.ZodNumber;
        close: z.ZodNumber;
        start: z.ZodNumber;
        duration: z.ZodNumber;
        colors: z.ZodObject<{
            wick: z.ZodString;
            body: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            wick: string;
            body: string;
        }, {
            wick: string;
            body: string;
        }>;
        wickThickness: z.ZodOptional<z.ZodNumber>;
        wickOpacity: z.ZodOptional<z.ZodNumber>;
        animation: z.ZodOptional<z.ZodObject<{
            enabled: z.ZodBoolean;
            duration: z.ZodOptional<z.ZodNumber>;
            delay: z.ZodOptional<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        }, {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }, {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }>, {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }, {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }>, {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }, {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }>, "many">;
    drawings: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<["trendline", "hline", "vline", "rectangle", "arrow", "circle", "path", "text", "fib", "wave"]>;
        color: z.ZodString;
        borderWidth: z.ZodNumber;
        opacity: z.ZodNumber;
        content: z.ZodOptional<z.ZodString>;
        price: z.ZodOptional<z.ZodNumber>;
        startPrice: z.ZodOptional<z.ZodNumber>;
        endPrice: z.ZodOptional<z.ZodNumber>;
        highPrice: z.ZodOptional<z.ZodNumber>;
        lowPrice: z.ZodOptional<z.ZodNumber>;
        startTime: z.ZodOptional<z.ZodNumber>;
        endTime: z.ZodOptional<z.ZodNumber>;
        animationStartTime: z.ZodOptional<z.ZodNumber>;
        animationDuration: z.ZodOptional<z.ZodNumber>;
        x: z.ZodOptional<z.ZodNumber>;
        y: z.ZodOptional<z.ZodNumber>;
        width: z.ZodOptional<z.ZodNumber>;
        height: z.ZodOptional<z.ZodNumber>;
        rotation: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        opacity: number;
        type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
        id: string;
        color: string;
        borderWidth: number;
        x?: number | undefined;
        y?: number | undefined;
        rotation?: number | undefined;
        height?: number | undefined;
        width?: number | undefined;
        content?: string | undefined;
        price?: number | undefined;
        startPrice?: number | undefined;
        endPrice?: number | undefined;
        highPrice?: number | undefined;
        lowPrice?: number | undefined;
        startTime?: number | undefined;
        endTime?: number | undefined;
        animationStartTime?: number | undefined;
        animationDuration?: number | undefined;
    }, {
        opacity: number;
        type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
        id: string;
        color: string;
        borderWidth: number;
        x?: number | undefined;
        y?: number | undefined;
        rotation?: number | undefined;
        height?: number | undefined;
        width?: number | undefined;
        content?: string | undefined;
        price?: number | undefined;
        startPrice?: number | undefined;
        endPrice?: number | undefined;
        highPrice?: number | undefined;
        lowPrice?: number | undefined;
        startTime?: number | undefined;
        endTime?: number | undefined;
        animationStartTime?: number | undefined;
        animationDuration?: number | undefined;
    }>, "many">;
    annotations: z.ZodArray<z.ZodEffects<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<["fvg", "orderblock", "liquidity", "bos", "mss", "structure"]>;
        startCandleIndex: z.ZodNumber;
        endCandleIndex: z.ZodNumber;
        highPrice: z.ZodNumber;
        lowPrice: z.ZodNumber;
        color: z.ZodString;
        label: z.ZodOptional<z.ZodString>;
        direction: z.ZodOptional<z.ZodEnum<["bullish", "bearish"]>>;
    }, "strip", z.ZodTypeAny, {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }, {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }>, {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }, {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }>, "many">;
    cameraKeyframes: z.ZodArray<z.ZodObject<{
        time: z.ZodNumber;
        zoom: z.ZodNumber;
        x: z.ZodNumber;
        y: z.ZodNumber;
        easing: z.ZodDefault<z.ZodEnum<["linear", "easeIn", "easeOut", "easeInOut"]>>;
    }, "strip", z.ZodTypeAny, {
        x: number;
        y: number;
        time: number;
        zoom: number;
        easing: "linear" | "easeIn" | "easeOut" | "easeInOut";
    }, {
        x: number;
        y: number;
        time: number;
        zoom: number;
        easing?: "linear" | "easeIn" | "easeOut" | "easeInOut" | undefined;
    }>, "many">;
    timelineTracks: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        objectId: z.ZodString;
        objectName: z.ZodString;
        clips: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            trackId: z.ZodString;
            objectId: z.ZodString;
            startTime: z.ZodNumber;
            duration: z.ZodNumber;
            property: z.ZodEnum<["opacity", "scale", "x", "y", "rotation", "height", "width", "scaleX", "scaleY"]>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }, {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }>, "many">;
        locked: z.ZodDefault<z.ZodBoolean>;
        visible: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        objectId: string;
        objectName: string;
        clips: {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }[];
        locked: boolean;
        visible: boolean;
    }, {
        id: string;
        objectId: string;
        objectName: string;
        clips: {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }[];
        locked?: boolean | undefined;
        visible?: boolean | undefined;
    }>, "many">;
    exportSettings: z.ZodObject<{
        format: z.ZodEnum<["mp4", "gif", "png", "png-sequence"]>;
        quality: z.ZodEnum<["low", "medium", "high", "4k"]>;
        fps: z.ZodEffects<z.ZodEnum<["24", "30", "50", "60"]>, number, "24" | "30" | "50" | "60">;
        bitrate: z.ZodOptional<z.ZodNumber>;
        aspectRatio: z.ZodEnum<["16:9", "9:16", "1:1", "4:5", "custom"]>;
    }, "strip", z.ZodTypeAny, {
        format: "mp4" | "gif" | "png" | "png-sequence";
        quality: "low" | "medium" | "high" | "4k";
        fps: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        bitrate?: number | undefined;
    }, {
        format: "mp4" | "gif" | "png" | "png-sequence";
        quality: "low" | "medium" | "high" | "4k";
        fps: "24" | "30" | "50" | "60";
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        bitrate?: number | undefined;
    }>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    duration: number;
    fps: number;
    schemaVersion: 1;
    projectId: string;
    canvas: {
        height: number;
        width: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    };
    candles: {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }[];
    drawings: {
        opacity: number;
        type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
        id: string;
        color: string;
        borderWidth: number;
        x?: number | undefined;
        y?: number | undefined;
        rotation?: number | undefined;
        height?: number | undefined;
        width?: number | undefined;
        content?: string | undefined;
        price?: number | undefined;
        startPrice?: number | undefined;
        endPrice?: number | undefined;
        highPrice?: number | undefined;
        lowPrice?: number | undefined;
        startTime?: number | undefined;
        endTime?: number | undefined;
        animationStartTime?: number | undefined;
        animationDuration?: number | undefined;
    }[];
    annotations: {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }[];
    cameraKeyframes: {
        x: number;
        y: number;
        time: number;
        zoom: number;
        easing: "linear" | "easeIn" | "easeOut" | "easeInOut";
    }[];
    timelineTracks: {
        id: string;
        objectId: string;
        objectName: string;
        clips: {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }[];
        locked: boolean;
        visible: boolean;
    }[];
    exportSettings: {
        format: "mp4" | "gif" | "png" | "png-sequence";
        quality: "low" | "medium" | "high" | "4k";
        fps: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        bitrate?: number | undefined;
    };
    createdAt: string;
    updatedAt: string;
}, {
    id: string;
    duration: number;
    fps: number;
    schemaVersion: 1;
    projectId: string;
    canvas: {
        height: number;
        width: number;
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    };
    candles: {
        low: number;
        high: number;
        id: string;
        open: number;
        close: number;
        start: number;
        duration: number;
        colors: {
            wick: string;
            body: string;
        };
        wickThickness?: number | undefined;
        wickOpacity?: number | undefined;
        animation?: {
            enabled: boolean;
            duration?: number | undefined;
            delay?: number | undefined;
        } | undefined;
    }[];
    drawings: {
        opacity: number;
        type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
        id: string;
        color: string;
        borderWidth: number;
        x?: number | undefined;
        y?: number | undefined;
        rotation?: number | undefined;
        height?: number | undefined;
        width?: number | undefined;
        content?: string | undefined;
        price?: number | undefined;
        startPrice?: number | undefined;
        endPrice?: number | undefined;
        highPrice?: number | undefined;
        lowPrice?: number | undefined;
        startTime?: number | undefined;
        endTime?: number | undefined;
        animationStartTime?: number | undefined;
        animationDuration?: number | undefined;
    }[];
    annotations: {
        type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
        id: string;
        color: string;
        highPrice: number;
        lowPrice: number;
        startCandleIndex: number;
        endCandleIndex: number;
        label?: string | undefined;
        direction?: "bullish" | "bearish" | undefined;
    }[];
    cameraKeyframes: {
        x: number;
        y: number;
        time: number;
        zoom: number;
        easing?: "linear" | "easeIn" | "easeOut" | "easeInOut" | undefined;
    }[];
    timelineTracks: {
        id: string;
        objectId: string;
        objectName: string;
        clips: {
            id: string;
            duration: number;
            startTime: number;
            trackId: string;
            objectId: string;
            property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
        }[];
        locked?: boolean | undefined;
        visible?: boolean | undefined;
    }[];
    exportSettings: {
        format: "mp4" | "gif" | "png" | "png-sequence";
        quality: "low" | "medium" | "high" | "4k";
        fps: "24" | "30" | "50" | "60";
        aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        bitrate?: number | undefined;
    };
    createdAt: string;
    updatedAt: string;
}>;
export type CreateSceneDocumentInput = z.infer<typeof CreateSceneDocumentInputSchema>;
export declare const CreateProjectSchema: z.ZodObject<{
    title: z.ZodString;
    ratio: z.ZodEnum<["16:9", "9:16", "1:1", "4:5", "custom"]>;
    duration: z.ZodNumber;
    fps: z.ZodNumber;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    duration: number;
    fps: number;
    title: string;
    ratio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    tags: string[];
}, {
    duration: number;
    fps: number;
    title: string;
    ratio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    tags?: string[] | undefined;
}>;
export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;
export declare const UpdateProjectSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    title?: string | undefined;
    tags?: string[] | undefined;
}, {
    title?: string | undefined;
    tags?: string[] | undefined;
}>;
export type UpdateProjectInput = z.infer<typeof UpdateProjectSchema>;
export declare const ListProjectsSchema: z.ZodObject<{
    search: z.ZodOptional<z.ZodString>;
    ratio: z.ZodOptional<z.ZodEnum<["16:9", "9:16", "1:1", "4:5", "custom"]>>;
    sort: z.ZodDefault<z.ZodEnum<["name", "created", "updated"]>>;
    order: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    limit: z.ZodDefault<z.ZodNumber>;
    offset: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    sort: "name" | "created" | "updated";
    order: "asc" | "desc";
    limit: number;
    offset: number;
    ratio?: "custom" | "16:9" | "9:16" | "1:1" | "4:5" | undefined;
    search?: string | undefined;
}, {
    sort?: "name" | "created" | "updated" | undefined;
    ratio?: "custom" | "16:9" | "9:16" | "1:1" | "4:5" | undefined;
    search?: string | undefined;
    order?: "asc" | "desc" | undefined;
    limit?: number | undefined;
    offset?: number | undefined;
}>;
export type ListProjectsInput = z.infer<typeof ListProjectsSchema>;
export declare const SaveSceneSchema: z.ZodObject<{
    scene: z.ZodEffects<z.ZodEffects<z.ZodObject<{
        schemaVersion: z.ZodLiteral<1>;
        id: z.ZodString;
        projectId: z.ZodString;
        canvas: z.ZodObject<{
            width: z.ZodNumber;
            height: z.ZodNumber;
            aspectRatio: z.ZodEnum<["16:9", "9:16", "1:1", "4:5", "custom"]>;
        }, "strip", z.ZodTypeAny, {
            height: number;
            width: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        }, {
            height: number;
            width: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        }>;
        fps: z.ZodNumber;
        duration: z.ZodNumber;
        candles: z.ZodArray<z.ZodEffects<z.ZodEffects<z.ZodObject<{
            id: z.ZodString;
            open: z.ZodNumber;
            high: z.ZodNumber;
            low: z.ZodNumber;
            close: z.ZodNumber;
            start: z.ZodNumber;
            duration: z.ZodNumber;
            colors: z.ZodObject<{
                wick: z.ZodString;
                body: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                wick: string;
                body: string;
            }, {
                wick: string;
                body: string;
            }>;
            wickThickness: z.ZodOptional<z.ZodNumber>;
            wickOpacity: z.ZodOptional<z.ZodNumber>;
            animation: z.ZodOptional<z.ZodObject<{
                enabled: z.ZodBoolean;
                duration: z.ZodOptional<z.ZodNumber>;
                delay: z.ZodOptional<z.ZodNumber>;
            }, "strip", z.ZodTypeAny, {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            }, {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            }>>;
        }, "strip", z.ZodTypeAny, {
            low: number;
            high: number;
            id: string;
            open: number;
            close: number;
            start: number;
            duration: number;
            colors: {
                wick: string;
                body: string;
            };
            wickThickness?: number | undefined;
            wickOpacity?: number | undefined;
            animation?: {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            } | undefined;
        }, {
            low: number;
            high: number;
            id: string;
            open: number;
            close: number;
            start: number;
            duration: number;
            colors: {
                wick: string;
                body: string;
            };
            wickThickness?: number | undefined;
            wickOpacity?: number | undefined;
            animation?: {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            } | undefined;
        }>, {
            low: number;
            high: number;
            id: string;
            open: number;
            close: number;
            start: number;
            duration: number;
            colors: {
                wick: string;
                body: string;
            };
            wickThickness?: number | undefined;
            wickOpacity?: number | undefined;
            animation?: {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            } | undefined;
        }, {
            low: number;
            high: number;
            id: string;
            open: number;
            close: number;
            start: number;
            duration: number;
            colors: {
                wick: string;
                body: string;
            };
            wickThickness?: number | undefined;
            wickOpacity?: number | undefined;
            animation?: {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            } | undefined;
        }>, {
            low: number;
            high: number;
            id: string;
            open: number;
            close: number;
            start: number;
            duration: number;
            colors: {
                wick: string;
                body: string;
            };
            wickThickness?: number | undefined;
            wickOpacity?: number | undefined;
            animation?: {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            } | undefined;
        }, {
            low: number;
            high: number;
            id: string;
            open: number;
            close: number;
            start: number;
            duration: number;
            colors: {
                wick: string;
                body: string;
            };
            wickThickness?: number | undefined;
            wickOpacity?: number | undefined;
            animation?: {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            } | undefined;
        }>, "many">;
        drawings: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            type: z.ZodEnum<["trendline", "hline", "vline", "rectangle", "arrow", "circle", "path", "text", "fib", "wave"]>;
            color: z.ZodString;
            borderWidth: z.ZodNumber;
            opacity: z.ZodNumber;
            content: z.ZodOptional<z.ZodString>;
            price: z.ZodOptional<z.ZodNumber>;
            startPrice: z.ZodOptional<z.ZodNumber>;
            endPrice: z.ZodOptional<z.ZodNumber>;
            highPrice: z.ZodOptional<z.ZodNumber>;
            lowPrice: z.ZodOptional<z.ZodNumber>;
            startTime: z.ZodOptional<z.ZodNumber>;
            endTime: z.ZodOptional<z.ZodNumber>;
            animationStartTime: z.ZodOptional<z.ZodNumber>;
            animationDuration: z.ZodOptional<z.ZodNumber>;
            x: z.ZodOptional<z.ZodNumber>;
            y: z.ZodOptional<z.ZodNumber>;
            width: z.ZodOptional<z.ZodNumber>;
            height: z.ZodOptional<z.ZodNumber>;
            rotation: z.ZodOptional<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            opacity: number;
            type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
            id: string;
            color: string;
            borderWidth: number;
            x?: number | undefined;
            y?: number | undefined;
            rotation?: number | undefined;
            height?: number | undefined;
            width?: number | undefined;
            content?: string | undefined;
            price?: number | undefined;
            startPrice?: number | undefined;
            endPrice?: number | undefined;
            highPrice?: number | undefined;
            lowPrice?: number | undefined;
            startTime?: number | undefined;
            endTime?: number | undefined;
            animationStartTime?: number | undefined;
            animationDuration?: number | undefined;
        }, {
            opacity: number;
            type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
            id: string;
            color: string;
            borderWidth: number;
            x?: number | undefined;
            y?: number | undefined;
            rotation?: number | undefined;
            height?: number | undefined;
            width?: number | undefined;
            content?: string | undefined;
            price?: number | undefined;
            startPrice?: number | undefined;
            endPrice?: number | undefined;
            highPrice?: number | undefined;
            lowPrice?: number | undefined;
            startTime?: number | undefined;
            endTime?: number | undefined;
            animationStartTime?: number | undefined;
            animationDuration?: number | undefined;
        }>, "many">;
        annotations: z.ZodArray<z.ZodEffects<z.ZodObject<{
            id: z.ZodString;
            type: z.ZodEnum<["fvg", "orderblock", "liquidity", "bos", "mss", "structure"]>;
            startCandleIndex: z.ZodNumber;
            endCandleIndex: z.ZodNumber;
            highPrice: z.ZodNumber;
            lowPrice: z.ZodNumber;
            color: z.ZodString;
            label: z.ZodOptional<z.ZodString>;
            direction: z.ZodOptional<z.ZodEnum<["bullish", "bearish"]>>;
        }, "strip", z.ZodTypeAny, {
            type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
            id: string;
            color: string;
            highPrice: number;
            lowPrice: number;
            startCandleIndex: number;
            endCandleIndex: number;
            label?: string | undefined;
            direction?: "bullish" | "bearish" | undefined;
        }, {
            type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
            id: string;
            color: string;
            highPrice: number;
            lowPrice: number;
            startCandleIndex: number;
            endCandleIndex: number;
            label?: string | undefined;
            direction?: "bullish" | "bearish" | undefined;
        }>, {
            type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
            id: string;
            color: string;
            highPrice: number;
            lowPrice: number;
            startCandleIndex: number;
            endCandleIndex: number;
            label?: string | undefined;
            direction?: "bullish" | "bearish" | undefined;
        }, {
            type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
            id: string;
            color: string;
            highPrice: number;
            lowPrice: number;
            startCandleIndex: number;
            endCandleIndex: number;
            label?: string | undefined;
            direction?: "bullish" | "bearish" | undefined;
        }>, "many">;
        cameraKeyframes: z.ZodArray<z.ZodObject<{
            time: z.ZodNumber;
            zoom: z.ZodNumber;
            x: z.ZodNumber;
            y: z.ZodNumber;
            easing: z.ZodDefault<z.ZodEnum<["linear", "easeIn", "easeOut", "easeInOut"]>>;
        }, "strip", z.ZodTypeAny, {
            x: number;
            y: number;
            time: number;
            zoom: number;
            easing: "linear" | "easeIn" | "easeOut" | "easeInOut";
        }, {
            x: number;
            y: number;
            time: number;
            zoom: number;
            easing?: "linear" | "easeIn" | "easeOut" | "easeInOut" | undefined;
        }>, "many">;
        timelineTracks: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            objectId: z.ZodString;
            objectName: z.ZodString;
            clips: z.ZodArray<z.ZodObject<{
                id: z.ZodString;
                trackId: z.ZodString;
                objectId: z.ZodString;
                startTime: z.ZodNumber;
                duration: z.ZodNumber;
                property: z.ZodEnum<["opacity", "scale", "x", "y", "rotation", "height", "width", "scaleX", "scaleY"]>;
            }, "strip", z.ZodTypeAny, {
                id: string;
                duration: number;
                startTime: number;
                trackId: string;
                objectId: string;
                property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
            }, {
                id: string;
                duration: number;
                startTime: number;
                trackId: string;
                objectId: string;
                property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
            }>, "many">;
            locked: z.ZodDefault<z.ZodBoolean>;
            visible: z.ZodDefault<z.ZodBoolean>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            objectId: string;
            objectName: string;
            clips: {
                id: string;
                duration: number;
                startTime: number;
                trackId: string;
                objectId: string;
                property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
            }[];
            locked: boolean;
            visible: boolean;
        }, {
            id: string;
            objectId: string;
            objectName: string;
            clips: {
                id: string;
                duration: number;
                startTime: number;
                trackId: string;
                objectId: string;
                property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
            }[];
            locked?: boolean | undefined;
            visible?: boolean | undefined;
        }>, "many">;
        exportSettings: z.ZodObject<{
            format: z.ZodEnum<["mp4", "gif", "png", "png-sequence"]>;
            quality: z.ZodEnum<["low", "medium", "high", "4k"]>;
            fps: z.ZodEffects<z.ZodEnum<["24", "30", "50", "60"]>, number, "24" | "30" | "50" | "60">;
            bitrate: z.ZodOptional<z.ZodNumber>;
            aspectRatio: z.ZodEnum<["16:9", "9:16", "1:1", "4:5", "custom"]>;
        }, "strip", z.ZodTypeAny, {
            format: "mp4" | "gif" | "png" | "png-sequence";
            quality: "low" | "medium" | "high" | "4k";
            fps: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
            bitrate?: number | undefined;
        }, {
            format: "mp4" | "gif" | "png" | "png-sequence";
            quality: "low" | "medium" | "high" | "4k";
            fps: "24" | "30" | "50" | "60";
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
            bitrate?: number | undefined;
        }>;
        createdAt: z.ZodString;
        updatedAt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        id: string;
        duration: number;
        fps: number;
        schemaVersion: 1;
        projectId: string;
        canvas: {
            height: number;
            width: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        };
        candles: {
            low: number;
            high: number;
            id: string;
            open: number;
            close: number;
            start: number;
            duration: number;
            colors: {
                wick: string;
                body: string;
            };
            wickThickness?: number | undefined;
            wickOpacity?: number | undefined;
            animation?: {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            } | undefined;
        }[];
        drawings: {
            opacity: number;
            type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
            id: string;
            color: string;
            borderWidth: number;
            x?: number | undefined;
            y?: number | undefined;
            rotation?: number | undefined;
            height?: number | undefined;
            width?: number | undefined;
            content?: string | undefined;
            price?: number | undefined;
            startPrice?: number | undefined;
            endPrice?: number | undefined;
            highPrice?: number | undefined;
            lowPrice?: number | undefined;
            startTime?: number | undefined;
            endTime?: number | undefined;
            animationStartTime?: number | undefined;
            animationDuration?: number | undefined;
        }[];
        annotations: {
            type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
            id: string;
            color: string;
            highPrice: number;
            lowPrice: number;
            startCandleIndex: number;
            endCandleIndex: number;
            label?: string | undefined;
            direction?: "bullish" | "bearish" | undefined;
        }[];
        cameraKeyframes: {
            x: number;
            y: number;
            time: number;
            zoom: number;
            easing: "linear" | "easeIn" | "easeOut" | "easeInOut";
        }[];
        timelineTracks: {
            id: string;
            objectId: string;
            objectName: string;
            clips: {
                id: string;
                duration: number;
                startTime: number;
                trackId: string;
                objectId: string;
                property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
            }[];
            locked: boolean;
            visible: boolean;
        }[];
        exportSettings: {
            format: "mp4" | "gif" | "png" | "png-sequence";
            quality: "low" | "medium" | "high" | "4k";
            fps: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
            bitrate?: number | undefined;
        };
        createdAt: string;
        updatedAt: string;
    }, {
        id: string;
        duration: number;
        fps: number;
        schemaVersion: 1;
        projectId: string;
        canvas: {
            height: number;
            width: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        };
        candles: {
            low: number;
            high: number;
            id: string;
            open: number;
            close: number;
            start: number;
            duration: number;
            colors: {
                wick: string;
                body: string;
            };
            wickThickness?: number | undefined;
            wickOpacity?: number | undefined;
            animation?: {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            } | undefined;
        }[];
        drawings: {
            opacity: number;
            type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
            id: string;
            color: string;
            borderWidth: number;
            x?: number | undefined;
            y?: number | undefined;
            rotation?: number | undefined;
            height?: number | undefined;
            width?: number | undefined;
            content?: string | undefined;
            price?: number | undefined;
            startPrice?: number | undefined;
            endPrice?: number | undefined;
            highPrice?: number | undefined;
            lowPrice?: number | undefined;
            startTime?: number | undefined;
            endTime?: number | undefined;
            animationStartTime?: number | undefined;
            animationDuration?: number | undefined;
        }[];
        annotations: {
            type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
            id: string;
            color: string;
            highPrice: number;
            lowPrice: number;
            startCandleIndex: number;
            endCandleIndex: number;
            label?: string | undefined;
            direction?: "bullish" | "bearish" | undefined;
        }[];
        cameraKeyframes: {
            x: number;
            y: number;
            time: number;
            zoom: number;
            easing?: "linear" | "easeIn" | "easeOut" | "easeInOut" | undefined;
        }[];
        timelineTracks: {
            id: string;
            objectId: string;
            objectName: string;
            clips: {
                id: string;
                duration: number;
                startTime: number;
                trackId: string;
                objectId: string;
                property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
            }[];
            locked?: boolean | undefined;
            visible?: boolean | undefined;
        }[];
        exportSettings: {
            format: "mp4" | "gif" | "png" | "png-sequence";
            quality: "low" | "medium" | "high" | "4k";
            fps: "24" | "30" | "50" | "60";
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
            bitrate?: number | undefined;
        };
        createdAt: string;
        updatedAt: string;
    }>, {
        id: string;
        duration: number;
        fps: number;
        schemaVersion: 1;
        projectId: string;
        canvas: {
            height: number;
            width: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        };
        candles: {
            low: number;
            high: number;
            id: string;
            open: number;
            close: number;
            start: number;
            duration: number;
            colors: {
                wick: string;
                body: string;
            };
            wickThickness?: number | undefined;
            wickOpacity?: number | undefined;
            animation?: {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            } | undefined;
        }[];
        drawings: {
            opacity: number;
            type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
            id: string;
            color: string;
            borderWidth: number;
            x?: number | undefined;
            y?: number | undefined;
            rotation?: number | undefined;
            height?: number | undefined;
            width?: number | undefined;
            content?: string | undefined;
            price?: number | undefined;
            startPrice?: number | undefined;
            endPrice?: number | undefined;
            highPrice?: number | undefined;
            lowPrice?: number | undefined;
            startTime?: number | undefined;
            endTime?: number | undefined;
            animationStartTime?: number | undefined;
            animationDuration?: number | undefined;
        }[];
        annotations: {
            type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
            id: string;
            color: string;
            highPrice: number;
            lowPrice: number;
            startCandleIndex: number;
            endCandleIndex: number;
            label?: string | undefined;
            direction?: "bullish" | "bearish" | undefined;
        }[];
        cameraKeyframes: {
            x: number;
            y: number;
            time: number;
            zoom: number;
            easing: "linear" | "easeIn" | "easeOut" | "easeInOut";
        }[];
        timelineTracks: {
            id: string;
            objectId: string;
            objectName: string;
            clips: {
                id: string;
                duration: number;
                startTime: number;
                trackId: string;
                objectId: string;
                property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
            }[];
            locked: boolean;
            visible: boolean;
        }[];
        exportSettings: {
            format: "mp4" | "gif" | "png" | "png-sequence";
            quality: "low" | "medium" | "high" | "4k";
            fps: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
            bitrate?: number | undefined;
        };
        createdAt: string;
        updatedAt: string;
    }, {
        id: string;
        duration: number;
        fps: number;
        schemaVersion: 1;
        projectId: string;
        canvas: {
            height: number;
            width: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        };
        candles: {
            low: number;
            high: number;
            id: string;
            open: number;
            close: number;
            start: number;
            duration: number;
            colors: {
                wick: string;
                body: string;
            };
            wickThickness?: number | undefined;
            wickOpacity?: number | undefined;
            animation?: {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            } | undefined;
        }[];
        drawings: {
            opacity: number;
            type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
            id: string;
            color: string;
            borderWidth: number;
            x?: number | undefined;
            y?: number | undefined;
            rotation?: number | undefined;
            height?: number | undefined;
            width?: number | undefined;
            content?: string | undefined;
            price?: number | undefined;
            startPrice?: number | undefined;
            endPrice?: number | undefined;
            highPrice?: number | undefined;
            lowPrice?: number | undefined;
            startTime?: number | undefined;
            endTime?: number | undefined;
            animationStartTime?: number | undefined;
            animationDuration?: number | undefined;
        }[];
        annotations: {
            type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
            id: string;
            color: string;
            highPrice: number;
            lowPrice: number;
            startCandleIndex: number;
            endCandleIndex: number;
            label?: string | undefined;
            direction?: "bullish" | "bearish" | undefined;
        }[];
        cameraKeyframes: {
            x: number;
            y: number;
            time: number;
            zoom: number;
            easing?: "linear" | "easeIn" | "easeOut" | "easeInOut" | undefined;
        }[];
        timelineTracks: {
            id: string;
            objectId: string;
            objectName: string;
            clips: {
                id: string;
                duration: number;
                startTime: number;
                trackId: string;
                objectId: string;
                property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
            }[];
            locked?: boolean | undefined;
            visible?: boolean | undefined;
        }[];
        exportSettings: {
            format: "mp4" | "gif" | "png" | "png-sequence";
            quality: "low" | "medium" | "high" | "4k";
            fps: "24" | "30" | "50" | "60";
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
            bitrate?: number | undefined;
        };
        createdAt: string;
        updatedAt: string;
    }>, {
        id: string;
        duration: number;
        fps: number;
        schemaVersion: 1;
        projectId: string;
        canvas: {
            height: number;
            width: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        };
        candles: {
            low: number;
            high: number;
            id: string;
            open: number;
            close: number;
            start: number;
            duration: number;
            colors: {
                wick: string;
                body: string;
            };
            wickThickness?: number | undefined;
            wickOpacity?: number | undefined;
            animation?: {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            } | undefined;
        }[];
        drawings: {
            opacity: number;
            type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
            id: string;
            color: string;
            borderWidth: number;
            x?: number | undefined;
            y?: number | undefined;
            rotation?: number | undefined;
            height?: number | undefined;
            width?: number | undefined;
            content?: string | undefined;
            price?: number | undefined;
            startPrice?: number | undefined;
            endPrice?: number | undefined;
            highPrice?: number | undefined;
            lowPrice?: number | undefined;
            startTime?: number | undefined;
            endTime?: number | undefined;
            animationStartTime?: number | undefined;
            animationDuration?: number | undefined;
        }[];
        annotations: {
            type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
            id: string;
            color: string;
            highPrice: number;
            lowPrice: number;
            startCandleIndex: number;
            endCandleIndex: number;
            label?: string | undefined;
            direction?: "bullish" | "bearish" | undefined;
        }[];
        cameraKeyframes: {
            x: number;
            y: number;
            time: number;
            zoom: number;
            easing: "linear" | "easeIn" | "easeOut" | "easeInOut";
        }[];
        timelineTracks: {
            id: string;
            objectId: string;
            objectName: string;
            clips: {
                id: string;
                duration: number;
                startTime: number;
                trackId: string;
                objectId: string;
                property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
            }[];
            locked: boolean;
            visible: boolean;
        }[];
        exportSettings: {
            format: "mp4" | "gif" | "png" | "png-sequence";
            quality: "low" | "medium" | "high" | "4k";
            fps: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
            bitrate?: number | undefined;
        };
        createdAt: string;
        updatedAt: string;
    }, {
        id: string;
        duration: number;
        fps: number;
        schemaVersion: 1;
        projectId: string;
        canvas: {
            height: number;
            width: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        };
        candles: {
            low: number;
            high: number;
            id: string;
            open: number;
            close: number;
            start: number;
            duration: number;
            colors: {
                wick: string;
                body: string;
            };
            wickThickness?: number | undefined;
            wickOpacity?: number | undefined;
            animation?: {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            } | undefined;
        }[];
        drawings: {
            opacity: number;
            type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
            id: string;
            color: string;
            borderWidth: number;
            x?: number | undefined;
            y?: number | undefined;
            rotation?: number | undefined;
            height?: number | undefined;
            width?: number | undefined;
            content?: string | undefined;
            price?: number | undefined;
            startPrice?: number | undefined;
            endPrice?: number | undefined;
            highPrice?: number | undefined;
            lowPrice?: number | undefined;
            startTime?: number | undefined;
            endTime?: number | undefined;
            animationStartTime?: number | undefined;
            animationDuration?: number | undefined;
        }[];
        annotations: {
            type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
            id: string;
            color: string;
            highPrice: number;
            lowPrice: number;
            startCandleIndex: number;
            endCandleIndex: number;
            label?: string | undefined;
            direction?: "bullish" | "bearish" | undefined;
        }[];
        cameraKeyframes: {
            x: number;
            y: number;
            time: number;
            zoom: number;
            easing?: "linear" | "easeIn" | "easeOut" | "easeInOut" | undefined;
        }[];
        timelineTracks: {
            id: string;
            objectId: string;
            objectName: string;
            clips: {
                id: string;
                duration: number;
                startTime: number;
                trackId: string;
                objectId: string;
                property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
            }[];
            locked?: boolean | undefined;
            visible?: boolean | undefined;
        }[];
        exportSettings: {
            format: "mp4" | "gif" | "png" | "png-sequence";
            quality: "low" | "medium" | "high" | "4k";
            fps: "24" | "30" | "50" | "60";
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
            bitrate?: number | undefined;
        };
        createdAt: string;
        updatedAt: string;
    }>;
    version: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    scene: {
        id: string;
        duration: number;
        fps: number;
        schemaVersion: 1;
        projectId: string;
        canvas: {
            height: number;
            width: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        };
        candles: {
            low: number;
            high: number;
            id: string;
            open: number;
            close: number;
            start: number;
            duration: number;
            colors: {
                wick: string;
                body: string;
            };
            wickThickness?: number | undefined;
            wickOpacity?: number | undefined;
            animation?: {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            } | undefined;
        }[];
        drawings: {
            opacity: number;
            type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
            id: string;
            color: string;
            borderWidth: number;
            x?: number | undefined;
            y?: number | undefined;
            rotation?: number | undefined;
            height?: number | undefined;
            width?: number | undefined;
            content?: string | undefined;
            price?: number | undefined;
            startPrice?: number | undefined;
            endPrice?: number | undefined;
            highPrice?: number | undefined;
            lowPrice?: number | undefined;
            startTime?: number | undefined;
            endTime?: number | undefined;
            animationStartTime?: number | undefined;
            animationDuration?: number | undefined;
        }[];
        annotations: {
            type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
            id: string;
            color: string;
            highPrice: number;
            lowPrice: number;
            startCandleIndex: number;
            endCandleIndex: number;
            label?: string | undefined;
            direction?: "bullish" | "bearish" | undefined;
        }[];
        cameraKeyframes: {
            x: number;
            y: number;
            time: number;
            zoom: number;
            easing: "linear" | "easeIn" | "easeOut" | "easeInOut";
        }[];
        timelineTracks: {
            id: string;
            objectId: string;
            objectName: string;
            clips: {
                id: string;
                duration: number;
                startTime: number;
                trackId: string;
                objectId: string;
                property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
            }[];
            locked: boolean;
            visible: boolean;
        }[];
        exportSettings: {
            format: "mp4" | "gif" | "png" | "png-sequence";
            quality: "low" | "medium" | "high" | "4k";
            fps: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
            bitrate?: number | undefined;
        };
        createdAt: string;
        updatedAt: string;
    };
    version: number;
}, {
    scene: {
        id: string;
        duration: number;
        fps: number;
        schemaVersion: 1;
        projectId: string;
        canvas: {
            height: number;
            width: number;
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
        };
        candles: {
            low: number;
            high: number;
            id: string;
            open: number;
            close: number;
            start: number;
            duration: number;
            colors: {
                wick: string;
                body: string;
            };
            wickThickness?: number | undefined;
            wickOpacity?: number | undefined;
            animation?: {
                enabled: boolean;
                duration?: number | undefined;
                delay?: number | undefined;
            } | undefined;
        }[];
        drawings: {
            opacity: number;
            type: "trendline" | "hline" | "vline" | "rectangle" | "arrow" | "circle" | "path" | "text" | "fib" | "wave";
            id: string;
            color: string;
            borderWidth: number;
            x?: number | undefined;
            y?: number | undefined;
            rotation?: number | undefined;
            height?: number | undefined;
            width?: number | undefined;
            content?: string | undefined;
            price?: number | undefined;
            startPrice?: number | undefined;
            endPrice?: number | undefined;
            highPrice?: number | undefined;
            lowPrice?: number | undefined;
            startTime?: number | undefined;
            endTime?: number | undefined;
            animationStartTime?: number | undefined;
            animationDuration?: number | undefined;
        }[];
        annotations: {
            type: "fvg" | "orderblock" | "liquidity" | "bos" | "mss" | "structure";
            id: string;
            color: string;
            highPrice: number;
            lowPrice: number;
            startCandleIndex: number;
            endCandleIndex: number;
            label?: string | undefined;
            direction?: "bullish" | "bearish" | undefined;
        }[];
        cameraKeyframes: {
            x: number;
            y: number;
            time: number;
            zoom: number;
            easing?: "linear" | "easeIn" | "easeOut" | "easeInOut" | undefined;
        }[];
        timelineTracks: {
            id: string;
            objectId: string;
            objectName: string;
            clips: {
                id: string;
                duration: number;
                startTime: number;
                trackId: string;
                objectId: string;
                property: "opacity" | "scale" | "x" | "y" | "rotation" | "height" | "width" | "scaleY" | "scaleX";
            }[];
            locked?: boolean | undefined;
            visible?: boolean | undefined;
        }[];
        exportSettings: {
            format: "mp4" | "gif" | "png" | "png-sequence";
            quality: "low" | "medium" | "high" | "4k";
            fps: "24" | "30" | "50" | "60";
            aspectRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
            bitrate?: number | undefined;
        };
        createdAt: string;
        updatedAt: string;
    };
    version: number;
}>;
export type SaveSceneInput = z.infer<typeof SaveSceneSchema>;
export declare const CreateTemplateSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    ratio: z.ZodEnum<["16:9", "9:16", "1:1", "4:5", "custom"]>;
    duration: z.ZodNumber;
    fps: z.ZodNumber;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    scene: z.ZodAny;
}, "strip", z.ZodTypeAny, {
    name: string;
    duration: number;
    fps: number;
    ratio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    tags: string[];
    scene?: any;
    description?: string | undefined;
}, {
    name: string;
    duration: number;
    fps: number;
    ratio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    tags?: string[] | undefined;
    scene?: any;
    description?: string | undefined;
}>;
export type CreateTemplateInput = z.infer<typeof CreateTemplateSchema>;
export declare const UpdateTemplateSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    scene: z.ZodOptional<z.ZodAny>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    tags?: string[] | undefined;
    scene?: any;
    description?: string | undefined;
}, {
    name?: string | undefined;
    tags?: string[] | undefined;
    scene?: any;
    description?: string | undefined;
}>;
export type UpdateTemplateInput = z.infer<typeof UpdateTemplateSchema>;
export declare const ListTemplatesSchema: z.ZodObject<{
    search: z.ZodOptional<z.ZodString>;
    ratio: z.ZodOptional<z.ZodEnum<["16:9", "9:16", "1:1", "4:5", "custom"]>>;
    sort: z.ZodDefault<z.ZodEnum<["name", "created", "updated"]>>;
    order: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    limit: z.ZodDefault<z.ZodNumber>;
    offset: z.ZodDefault<z.ZodNumber>;
    includeBuiltIn: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    sort: "name" | "created" | "updated";
    order: "asc" | "desc";
    limit: number;
    offset: number;
    includeBuiltIn: boolean;
    ratio?: "custom" | "16:9" | "9:16" | "1:1" | "4:5" | undefined;
    search?: string | undefined;
}, {
    sort?: "name" | "created" | "updated" | undefined;
    ratio?: "custom" | "16:9" | "9:16" | "1:1" | "4:5" | undefined;
    search?: string | undefined;
    order?: "asc" | "desc" | undefined;
    limit?: number | undefined;
    offset?: number | undefined;
    includeBuiltIn?: boolean | undefined;
}>;
export type ListTemplatesInput = z.infer<typeof ListTemplatesSchema>;
export declare const SaveProjectAsTemplateSchema: z.ZodObject<{
    projectId: z.ZodString;
    templateName: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    makePublic: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    projectId: string;
    tags: string[];
    templateName: string;
    makePublic: boolean;
    description?: string | undefined;
}, {
    projectId: string;
    templateName: string;
    tags?: string[] | undefined;
    description?: string | undefined;
    makePublic?: boolean | undefined;
}>;
export type SaveProjectAsTemplateInput = z.infer<typeof SaveProjectAsTemplateSchema>;
export declare const PatternCategoryEnum: z.ZodEnum<["Market Structure", "Liquidity Concepts", "Imbalances & Zones", "Advanced Setups"]>;
export declare const CreatePatternSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    category: z.ZodEnum<["Market Structure", "Liquidity Concepts", "Imbalances & Zones", "Advanced Setups"]>;
    content: z.ZodAny;
    previewUrl: z.ZodOptional<z.ZodString>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    name: string;
    tags: string[];
    category: "Market Structure" | "Liquidity Concepts" | "Imbalances & Zones" | "Advanced Setups";
    content?: any;
    description?: string | undefined;
    previewUrl?: string | undefined;
}, {
    name: string;
    category: "Market Structure" | "Liquidity Concepts" | "Imbalances & Zones" | "Advanced Setups";
    content?: any;
    tags?: string[] | undefined;
    description?: string | undefined;
    previewUrl?: string | undefined;
}>;
export type CreatePatternInput = z.infer<typeof CreatePatternSchema>;
export declare const UpdatePatternSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    content: z.ZodOptional<z.ZodAny>;
    previewUrl: z.ZodOptional<z.ZodString>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    content?: any;
    tags?: string[] | undefined;
    description?: string | undefined;
    previewUrl?: string | undefined;
}, {
    name?: string | undefined;
    content?: any;
    tags?: string[] | undefined;
    description?: string | undefined;
    previewUrl?: string | undefined;
}>;
export type UpdatePatternInput = z.infer<typeof UpdatePatternSchema>;
export declare const ListPatternsSchema: z.ZodObject<{
    category: z.ZodOptional<z.ZodEnum<["Market Structure", "Liquidity Concepts", "Imbalances & Zones", "Advanced Setups"]>>;
    search: z.ZodOptional<z.ZodString>;
    sort: z.ZodDefault<z.ZodEnum<["name", "created", "updated"]>>;
    order: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    limit: z.ZodDefault<z.ZodNumber>;
    offset: z.ZodDefault<z.ZodNumber>;
    includeBuiltIn: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    sort: "name" | "created" | "updated";
    order: "asc" | "desc";
    limit: number;
    offset: number;
    includeBuiltIn: boolean;
    search?: string | undefined;
    category?: "Market Structure" | "Liquidity Concepts" | "Imbalances & Zones" | "Advanced Setups" | undefined;
}, {
    sort?: "name" | "created" | "updated" | undefined;
    search?: string | undefined;
    order?: "asc" | "desc" | undefined;
    limit?: number | undefined;
    offset?: number | undefined;
    includeBuiltIn?: boolean | undefined;
    category?: "Market Structure" | "Liquidity Concepts" | "Imbalances & Zones" | "Advanced Setups" | undefined;
}>;
export type ListPatternsInput = z.infer<typeof ListPatternsSchema>;
export declare const InsertPatternIntoProjectSchema: z.ZodObject<{
    projectId: z.ZodString;
    patternId: z.ZodString;
    position: z.ZodOptional<z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        x: number;
        y: number;
    }, {
        x: number;
        y: number;
    }>>;
}, "strip", z.ZodTypeAny, {
    projectId: string;
    patternId: string;
    position?: {
        x: number;
        y: number;
    } | undefined;
}, {
    projectId: string;
    patternId: string;
    position?: {
        x: number;
        y: number;
    } | undefined;
}>;
export type InsertPatternIntoProjectInput = z.infer<typeof InsertPatternIntoProjectSchema>;
export declare const SettingsSchema: z.ZodObject<{
    theme: z.ZodDefault<z.ZodEnum<["light", "dark"]>>;
    defaultRatio: z.ZodDefault<z.ZodEnum<["16:9", "9:16", "1:1", "4:5", "custom"]>>;
    defaultFps: z.ZodDefault<z.ZodNumber>;
    defaultDuration: z.ZodDefault<z.ZodNumber>;
    autoSaveEnabled: z.ZodDefault<z.ZodBoolean>;
    autoSaveIntervalMs: z.ZodDefault<z.ZodNumber>;
    exportFormat: z.ZodDefault<z.ZodEnum<["mp4", "gif", "png", "png-sequence"]>>;
    exportQuality: z.ZodDefault<z.ZodEnum<["low", "medium", "high", "4k"]>>;
    gridEnabled: z.ZodDefault<z.ZodBoolean>;
    gridSize: z.ZodDefault<z.ZodNumber>;
    snapEnabled: z.ZodDefault<z.ZodBoolean>;
    snapDistance: z.ZodDefault<z.ZodNumber>;
    bullishColor: z.ZodDefault<z.ZodString>;
    bearishColor: z.ZodDefault<z.ZodString>;
    wickBullish: z.ZodDefault<z.ZodString>;
    wickBearish: z.ZodDefault<z.ZodString>;
    candleWidth: z.ZodDefault<z.ZodNumber>;
    animDuration: z.ZodDefault<z.ZodString>;
    easingStyle: z.ZodDefault<z.ZodEnum<["Linear", "Ease In (Quad)", "Ease Out (Quad)", "Ease In-Out (Bezier)"]>>;
    priceAxisPrecision: z.ZodDefault<z.ZodEnum<["2 Decimals (e.g. 1.08)", "4 Decimals (e.g. 1.0820)", "5 Decimals (e.g. 1.08200)"]>>;
    timezone: z.ZodDefault<z.ZodEnum<["UTC / No Shading", "UTC / London & NY Highlight", "UTC / Asia & London", "UTC / All Sessions"]>>;
    ohlcValidation: z.ZodDefault<z.ZodBoolean>;
    gridOpacity: z.ZodDefault<z.ZodNumber>;
    showGrid: z.ZodDefault<z.ZodBoolean>;
    timelineSnapToGrid: z.ZodDefault<z.ZodBoolean>;
    preferences: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    theme: "light" | "dark";
    defaultRatio: "custom" | "16:9" | "9:16" | "1:1" | "4:5";
    defaultFps: number;
    defaultDuration: number;
    autoSaveEnabled: boolean;
    autoSaveIntervalMs: number;
    exportFormat: "mp4" | "gif" | "png" | "png-sequence";
    exportQuality: "low" | "medium" | "high" | "4k";
    gridEnabled: boolean;
    gridSize: number;
    snapEnabled: boolean;
    snapDistance: number;
    bullishColor: string;
    bearishColor: string;
    wickBullish: string;
    wickBearish: string;
    candleWidth: number;
    animDuration: string;
    easingStyle: "Linear" | "Ease In (Quad)" | "Ease Out (Quad)" | "Ease In-Out (Bezier)";
    priceAxisPrecision: "2 Decimals (e.g. 1.08)" | "4 Decimals (e.g. 1.0820)" | "5 Decimals (e.g. 1.08200)";
    timezone: "UTC / No Shading" | "UTC / London & NY Highlight" | "UTC / Asia & London" | "UTC / All Sessions";
    ohlcValidation: boolean;
    gridOpacity: number;
    showGrid: boolean;
    timelineSnapToGrid: boolean;
    preferences: Record<string, any>;
}, {
    theme?: "light" | "dark" | undefined;
    defaultRatio?: "custom" | "16:9" | "9:16" | "1:1" | "4:5" | undefined;
    defaultFps?: number | undefined;
    defaultDuration?: number | undefined;
    autoSaveEnabled?: boolean | undefined;
    autoSaveIntervalMs?: number | undefined;
    exportFormat?: "mp4" | "gif" | "png" | "png-sequence" | undefined;
    exportQuality?: "low" | "medium" | "high" | "4k" | undefined;
    gridEnabled?: boolean | undefined;
    gridSize?: number | undefined;
    snapEnabled?: boolean | undefined;
    snapDistance?: number | undefined;
    bullishColor?: string | undefined;
    bearishColor?: string | undefined;
    wickBullish?: string | undefined;
    wickBearish?: string | undefined;
    candleWidth?: number | undefined;
    animDuration?: string | undefined;
    easingStyle?: "Linear" | "Ease In (Quad)" | "Ease Out (Quad)" | "Ease In-Out (Bezier)" | undefined;
    priceAxisPrecision?: "2 Decimals (e.g. 1.08)" | "4 Decimals (e.g. 1.0820)" | "5 Decimals (e.g. 1.08200)" | undefined;
    timezone?: "UTC / No Shading" | "UTC / London & NY Highlight" | "UTC / Asia & London" | "UTC / All Sessions" | undefined;
    ohlcValidation?: boolean | undefined;
    gridOpacity?: number | undefined;
    showGrid?: boolean | undefined;
    timelineSnapToGrid?: boolean | undefined;
    preferences?: Record<string, any> | undefined;
}>;
export type Settings = z.infer<typeof SettingsSchema>;
export declare const UpdateSettingsSchema: z.ZodObject<{
    theme: z.ZodOptional<z.ZodDefault<z.ZodEnum<["light", "dark"]>>>;
    defaultRatio: z.ZodOptional<z.ZodDefault<z.ZodEnum<["16:9", "9:16", "1:1", "4:5", "custom"]>>>;
    defaultFps: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    defaultDuration: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    autoSaveEnabled: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    autoSaveIntervalMs: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    exportFormat: z.ZodOptional<z.ZodDefault<z.ZodEnum<["mp4", "gif", "png", "png-sequence"]>>>;
    exportQuality: z.ZodOptional<z.ZodDefault<z.ZodEnum<["low", "medium", "high", "4k"]>>>;
    gridEnabled: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    gridSize: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    snapEnabled: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    snapDistance: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    bullishColor: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    bearishColor: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    wickBullish: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    wickBearish: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    candleWidth: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    animDuration: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    easingStyle: z.ZodOptional<z.ZodDefault<z.ZodEnum<["Linear", "Ease In (Quad)", "Ease Out (Quad)", "Ease In-Out (Bezier)"]>>>;
    priceAxisPrecision: z.ZodOptional<z.ZodDefault<z.ZodEnum<["2 Decimals (e.g. 1.08)", "4 Decimals (e.g. 1.0820)", "5 Decimals (e.g. 1.08200)"]>>>;
    timezone: z.ZodOptional<z.ZodDefault<z.ZodEnum<["UTC / No Shading", "UTC / London & NY Highlight", "UTC / Asia & London", "UTC / All Sessions"]>>>;
    ohlcValidation: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    gridOpacity: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    showGrid: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    timelineSnapToGrid: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    preferences: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>>;
}, "strip", z.ZodTypeAny, {
    theme?: "light" | "dark" | undefined;
    defaultRatio?: "custom" | "16:9" | "9:16" | "1:1" | "4:5" | undefined;
    defaultFps?: number | undefined;
    defaultDuration?: number | undefined;
    autoSaveEnabled?: boolean | undefined;
    autoSaveIntervalMs?: number | undefined;
    exportFormat?: "mp4" | "gif" | "png" | "png-sequence" | undefined;
    exportQuality?: "low" | "medium" | "high" | "4k" | undefined;
    gridEnabled?: boolean | undefined;
    gridSize?: number | undefined;
    snapEnabled?: boolean | undefined;
    snapDistance?: number | undefined;
    bullishColor?: string | undefined;
    bearishColor?: string | undefined;
    wickBullish?: string | undefined;
    wickBearish?: string | undefined;
    candleWidth?: number | undefined;
    animDuration?: string | undefined;
    easingStyle?: "Linear" | "Ease In (Quad)" | "Ease Out (Quad)" | "Ease In-Out (Bezier)" | undefined;
    priceAxisPrecision?: "2 Decimals (e.g. 1.08)" | "4 Decimals (e.g. 1.0820)" | "5 Decimals (e.g. 1.08200)" | undefined;
    timezone?: "UTC / No Shading" | "UTC / London & NY Highlight" | "UTC / Asia & London" | "UTC / All Sessions" | undefined;
    ohlcValidation?: boolean | undefined;
    gridOpacity?: number | undefined;
    showGrid?: boolean | undefined;
    timelineSnapToGrid?: boolean | undefined;
    preferences?: Record<string, any> | undefined;
}, {
    theme?: "light" | "dark" | undefined;
    defaultRatio?: "custom" | "16:9" | "9:16" | "1:1" | "4:5" | undefined;
    defaultFps?: number | undefined;
    defaultDuration?: number | undefined;
    autoSaveEnabled?: boolean | undefined;
    autoSaveIntervalMs?: number | undefined;
    exportFormat?: "mp4" | "gif" | "png" | "png-sequence" | undefined;
    exportQuality?: "low" | "medium" | "high" | "4k" | undefined;
    gridEnabled?: boolean | undefined;
    gridSize?: number | undefined;
    snapEnabled?: boolean | undefined;
    snapDistance?: number | undefined;
    bullishColor?: string | undefined;
    bearishColor?: string | undefined;
    wickBullish?: string | undefined;
    wickBearish?: string | undefined;
    candleWidth?: number | undefined;
    animDuration?: string | undefined;
    easingStyle?: "Linear" | "Ease In (Quad)" | "Ease Out (Quad)" | "Ease In-Out (Bezier)" | undefined;
    priceAxisPrecision?: "2 Decimals (e.g. 1.08)" | "4 Decimals (e.g. 1.0820)" | "5 Decimals (e.g. 1.08200)" | undefined;
    timezone?: "UTC / No Shading" | "UTC / London & NY Highlight" | "UTC / Asia & London" | "UTC / All Sessions" | undefined;
    ohlcValidation?: boolean | undefined;
    gridOpacity?: number | undefined;
    showGrid?: boolean | undefined;
    timelineSnapToGrid?: boolean | undefined;
    preferences?: Record<string, any> | undefined;
}>;
export type UpdateSettingsInput = z.infer<typeof UpdateSettingsSchema>;
//# sourceMappingURL=schemas.d.ts.map