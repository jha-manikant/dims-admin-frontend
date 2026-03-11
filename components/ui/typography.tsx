import { ReactNode } from "react";
import { cn } from "@/lib/utils";

type TextStyleProps = {
  [key: string]: string;
};

type FontStyleProps = {
  [key: string]: string;
};

type ColorStyleProps = {
  [key: string]: string;
};

type CustomTextProps = {
  children: ReactNode;
  size: keyof TextStyleProps;
  weight?: keyof FontStyleProps;
  color?: keyof ColorStyleProps;
  className?: string;
  as?: "p" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "span";
};

const textStyle: TextStyleProps = {
  xs: "text-xs md:text-xs", // Paragraph
  sm: "text-xs md:text-sm", // Content
  md: "text-sm md:text-base", // Label
  lg: "text-base md:text-lg", // Sub heading
  xl: "text-lg md:text-xl", // Heading
  "2xl": "text-xl md:text-2xl", // Title
  "3xl": "text-2xl md:text-3xl", // Title
  "4xl": "text-3xl md:text-4xl", // Title
};

const fontStyle: FontStyleProps = {
  light: "font-light",
  normal: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
  bold: "font-bold",
};

const colorStyle: ColorStyleProps = {
  default: "text-dims-text-dark",
  primary: "text-primary",
  secondary: "text-secondary",
  gray: "text-gray",
  darkGray: "text-darkGray",
  peach: "text-peach",
  lightGreen: "text-light-green",
  liquidGlass: "text-liquid-glass",
};

export const Typography = ({
  children,
  size,
  weight = "normal",
  color = "default",
  className,
  as: Component = "p",
}: CustomTextProps) => {
  const sizeClassName = textStyle[size];
  const weightClassName = fontStyle[weight];
  const colorClassName = colorStyle[color];

  return (
    <Component
      className={cn(sizeClassName, weightClassName, colorClassName, className)}
    >
      {children}
    </Component>
  );
};
