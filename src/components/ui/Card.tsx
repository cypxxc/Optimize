import { HTMLAttributes, forwardRef } from "react";
import clsx from "clsx";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    hoverEffect?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
    ({ className, hoverEffect = false, children, ...props }, ref) => {
        return (
            <div
                ref={ref}
                className={clsx(
                    "relative overflow-hidden rounded-xl border border-white/5 bg-surface/50 p-6 backdrop-blur-sm transition-all duration-300",
                    hoverEffect && "hover:border-primary/30 hover:shadow-[0_0_20px_rgba(0,229,255,0.1)] hover:-translate-y-1",
                    className
                )}
                {...props}
            >
                {children}
            </div>
        );
    }
);
Card.displayName = "Card";

export const CardTitle = ({ className, children, ...props }: HTMLAttributes<HTMLHeadingElement>) => (
    <h3 className={clsx("text-lg font-bold text-white mb-1", className)} {...props}>
        {children}
    </h3>
);

export const CardDescription = ({ className, children, ...props }: HTMLAttributes<HTMLParagraphElement>) => (
    <p className={clsx("text-sm text-gray-400", className)} {...props}>
        {children}
    </p>
);

export const CardValue = ({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) => (
    <div className={clsx("text-3xl font-mono font-bold text-primary mt-2", className)} {...props}>
        {children}
    </div>
);
