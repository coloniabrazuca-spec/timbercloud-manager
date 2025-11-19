import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { useNavigate } from "react-router-dom";
import { 
  Trees, 
  TrendingUp, 
  BarChart3, 
  Shield, 
  Clock, 
  Users,
  Package,
  Truck,
  CheckCircle2
} from "lucide-react";
import heroImage from "@/assets/hero-sawmill.jpg";

export default function Landing() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Trees className="h-10 w-10 text-primary" />,
      title: "Gestão de Estoque",
      description: "Controle completo de madeira em tempo real com alertas automáticos"
    },
    {
      icon: <Truck className="h-10 w-10 text-primary" />,
      title: "Recebimento de Caminhões",
      description: "Registro rápido de entregas com atualização automática do estoque"
    },
    {
      icon: <Package className="h-10 w-10 text-primary" />,
      title: "Produção de Paletes",
      description: "Acompanhe a produção diária e consumo de madeira"
    },
    {
      icon: <BarChart3 className="h-10 w-10 text-primary" />,
      title: "Relatórios Completos",
      description: "Exportação para PDF e Excel de todas as operações"
    },
    {
      icon: <TrendingUp className="h-10 w-10 text-primary" />,
      title: "Gestão de Vendas",
      description: "Controle completo de vendas, pagamentos e clientes"
    },
    {
      icon: <Shield className="h-10 w-10 text-primary" />,
      title: "Seguro e Confiável",
      description: "Sistema robusto com controle de permissões e backup automático"
    }
  ];

  const benefits = [
    "Redução de erros manuais em até 90%",
    "Visão completa do negócio em tempo real",
    "Aumento de produtividade da equipe",
    "Controle financeiro preciso",
    "Decisões baseadas em dados reais"
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trees className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-foreground">JMC TimberCloud</h1>
                <p className="text-xs text-muted-foreground">Gestão Inteligente</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <WhatsAppButton variant="default" />
              <Button variant="outline" onClick={() => navigate("/login")}>
                Entrar
              </Button>
              <Button onClick={() => navigate("/register")}>
                Criar Conta
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className="absolute inset-0 bg-gradient-hero" />
        </div>
        
        <div className="container relative z-10 mx-auto px-4 py-24 md:py-32">
          <div className="max-w-3xl">
            <h2 className="mb-6 text-5xl md:text-6xl font-bold text-white leading-tight">
              Gestão Completa para Sua Serraria
            </h2>
            <p className="mb-8 text-xl text-white/90">
              Controle estoque, produção e vendas em um único sistema. 
              Decisões mais rápidas, resultados melhores.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button 
                size="lg" 
                onClick={() => navigate("/register")}
                className="bg-primary hover:bg-primary/90"
              >
                Começar Agora Grátis
              </Button>
              <WhatsAppButton variant="hero" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Tudo que você precisa em um só lugar
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Funcionalidades completas para gestão profissional da sua serraria
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-2 hover:border-primary transition-colors">
                <CardContent className="p-6">
                  <div className="mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-bold mb-2 text-foreground">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-foreground mb-6">
                Por que escolher o JMC TimberCloud?
              </h2>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                    <p className="text-lg text-foreground">{benefit}</p>
                  </div>
                ))}
              </div>
              <div className="mt-8 p-6 bg-primary/10 rounded-lg border border-primary/20">
                <div className="flex items-center gap-3 mb-2">
                  <Clock className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold text-foreground">Economia de Tempo</h3>
                </div>
                <p className="text-muted-foreground">
                  Reduza de horas para minutos o tempo gasto em tarefas administrativas
                </p>
              </div>
            </div>
            <div className="space-y-6">
              <Card className="bg-gradient-wood border-2">
                <CardContent className="p-8 text-center">
                  <Users className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-2xl font-bold mb-2 text-foreground">500+</h3>
                  <p className="text-muted-foreground">Serrarias Atendidas</p>
                </CardContent>
              </Card>
              <Card className="border-2">
                <CardContent className="p-8 text-center">
                  <TrendingUp className="h-12 w-12 text-success mx-auto mb-4" />
                  <h3 className="text-2xl font-bold mb-2 text-foreground">35%</h3>
                  <p className="text-muted-foreground">Aumento Médio de Produtividade</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">
            Pronto para transformar sua gestão?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Comece agora e veja os resultados em poucos dias
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button 
              size="lg" 
              variant="secondary"
              onClick={() => navigate("/register")}
            >
              Criar Conta Grátis
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="bg-transparent text-primary-foreground border-primary-foreground hover:bg-primary-foreground/10"
              asChild
            >
              <a href="https://wa.me/5515998716029?text=Ol%C3%A1,%20quero%20saber%20mais%20sobre%20o%20JMC%20TimberCloud" 
                 target="_blank" 
                 rel="noopener noreferrer">
                Falar com Especialista
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Trees className="h-6 w-6 text-primary" />
                <span className="font-bold text-foreground">JMC TimberCloud</span>
              </div>
              <p className="text-muted-foreground">
                Solução completa para gestão de serrarias e produção de paletes
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4 text-foreground">Contato</h3>
              <div className="space-y-2 text-muted-foreground">
                <p>📞 +55 15 99871-6029</p>
                <p>✉️ contato@jmctimbercloud.com.br</p>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-4 text-foreground">Suporte</h3>
              <WhatsAppButton variant="default" />
              <p className="text-sm text-muted-foreground mt-4">
                Atendimento via WhatsApp das 8h às 18h
              </p>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2025 JMC TimberCloud. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>

      {/* Fixed WhatsApp Button */}
      <WhatsAppButton variant="fixed" />
    </div>
  );
}
