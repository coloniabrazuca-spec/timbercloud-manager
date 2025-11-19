import { MessageCircle } from "lucide-react";
import { Button } from "./ui/button";

interface WhatsAppButtonProps {
  variant?: "default" | "hero" | "fixed";
}

export const WhatsAppButton = ({ variant = "default" }: WhatsAppButtonProps) => {
  const phoneNumber = "5515998716029";
  const message = encodeURIComponent("Olá, preciso de suporte no sistema JMC TimberCloud.");
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

  if (variant === "fixed") {
    return (
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-elegant transition-all hover:scale-110 hover:shadow-xl"
        aria-label="Suporte via WhatsApp"
      >
        <MessageCircle className="h-7 w-7" />
      </a>
    );
  }

  if (variant === "hero") {
    return (
      <Button
        asChild
        size="lg"
        className="bg-[#25D366] text-white hover:bg-[#20BA5A] border-none"
      >
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
          <MessageCircle className="mr-2 h-5 w-5" />
          Suporte WhatsApp
        </a>
      </Button>
    );
  }

  return (
    <Button asChild variant="outline" size="sm">
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
        <MessageCircle className="mr-2 h-4 w-4" />
        Suporte
      </a>
    </Button>
  );
};
