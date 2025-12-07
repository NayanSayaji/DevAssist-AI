import { motion } from "framer-motion";
import { ReactNode } from "react";
import { Link } from "react-router-dom";

interface AnimatedButtonProps {
  children: ReactNode;
  to?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
}

export function AnimatedButton({ 
  children, 
  to, 
  onClick, 
  variant = "primary",
  className = "" 
}: AnimatedButtonProps) {
  const baseClasses = "relative inline-flex h-12 overflow-hidden rounded-full p-[1px] focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:ring-offset-slate-50";
  
  const variantClasses = {
    primary: "bg-[conic-gradient(from_90deg_at_50%_50%,#E2CBFF_0%,#393BB2_50%,#E2CBFF_100%)]",
    secondary: "bg-gradient-to-r from-purple-500 to-blue-500",
    ghost: "border border-neutral-800"
  };

  const contentClasses = {
    primary: "bg-slate-950 text-white",
    secondary: "bg-gradient-to-r from-purple-600 to-blue-600 text-white",
    ghost: "bg-transparent text-white hover:bg-neutral-900"
  };

  const buttonContent = (
    <motion.span
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`inline-flex h-full w-full cursor-pointer items-center justify-center rounded-full px-8 py-1 text-sm font-medium backdrop-blur-3xl transition-colors ${contentClasses[variant]}`}
    >
      {children}
    </motion.span>
  );

  if (to) {
    return (
      <Link to={to} className={`${baseClasses} ${className}`}>
        <span className={`absolute inset-[-1000%] animate-[spin_2s_linear_infinite] ${variantClasses[variant]}`} />
        {buttonContent}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={`${baseClasses} ${className}`}>
      <span className={`absolute inset-[-1000%] animate-[spin_2s_linear_infinite] ${variantClasses[variant]}`} />
      {buttonContent}
    </button>
  );
}
