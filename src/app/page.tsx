"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, ShoppingCart, BarChart3, Clock, ShieldCheck, Zap, Smartphone } from "lucide-react";

export default function Home() {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 selection:bg-indigo-500/30">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">Portal 24h</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hidden sm:block text-sm font-medium text-neutral-300 hover:text-white transition-colors">
              Já tem uma conta?
            </Link>
            <Link href="/login" className="text-sm font-medium bg-white text-black px-5 py-2.5 rounded-full hover:bg-neutral-200 transition-colors shadow-lg hover:shadow-xl">
              Acessar Sistema
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-neutral-950 to-neutral-950 -z-10" />
        
        <motion.div 
          className="max-w-4xl mx-auto text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-sm font-medium mb-8">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
            Plataforma 100% online
          </motion.div>
          
          <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
            A revolução na gestão do seu negócio
          </motion.h1>
          
          <motion.p variants={itemVariants} className="text-lg md:text-xl text-neutral-400 mb-10 max-w-2xl mx-auto">
            Uma plataforma completa para Frente de Caixa (PDV), gestão de estoque e retaguarda administrativa. Tudo em tempo real.
          </motion.p>
          
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/login" className="w-full sm:w-auto px-8 py-4 bg-white text-black rounded-full font-semibold flex items-center justify-center gap-2 hover:scale-105 transition-transform shadow-xl shadow-white/10">
              Testar Agora
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="#recursos" className="w-full sm:w-auto px-8 py-4 bg-white/5 text-white border border-white/10 rounded-full font-medium flex items-center justify-center hover:bg-white/10 transition-colors">
              Conheça os recursos
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section id="recursos" className="py-24 px-6 bg-neutral-950 relative">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Tudo que você precisa em um só lugar</h2>
            <p className="text-neutral-400">Ferramentas poderosas desenhadas para acelerar suas vendas.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: idx * 0.1 }}
                className="p-8 rounded-3xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-colors group"
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-gradient-to-br ${feature.color} shadow-lg`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-neutral-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="border-t border-white/5 py-12 text-center text-neutral-500 bg-black/50">
        <p>© 2026 Portal 24h. Todos os direitos reservados.</p>
        <p className="text-sm mt-2">Feito para revolucionar negócios locais.</p>
      </footer>
    </div>
  );
}

const features = [
  {
    title: "PDV Ultra-rápido",
    description: "Frente de caixa otimizado para agilidade, com busca inteligente de produtos e finalização em segundos.",
    icon: <ShoppingCart className="w-7 h-7 text-white" />,
    color: "from-blue-600 to-cyan-500"
  },
  {
    title: "Gestão em Tempo Real",
    description: "Estoque e fluxo de caixa atualizados no exato momento da venda. Diga adeus às conciliações manuais.",
    icon: <BarChart3 className="w-7 h-7 text-white" />,
    color: "from-purple-600 to-pink-500"
  },
  {
    title: "Multi-dispositivo",
    description: "Acesse de qualquer lugar. Nossa plataforma funciona perfeitamente em PCs, tablets e smartphones.",
    icon: <Smartphone className="w-7 h-7 text-white" />,
    color: "from-orange-500 to-red-500"
  },
  {
    title: "Controle de Acesso",
    description: "Perfis de Administrador, Caixa e Garçom com permissões granulares e extremamente seguras.",
    icon: <ShieldCheck className="w-7 h-7 text-white" />,
    color: "from-emerald-600 to-teal-500"
  },
  {
    title: "Operação Contínua",
    description: "Sistema robusto projetado especialmente para estabelecimentos que operam sem interrupções.",
    icon: <Clock className="w-7 h-7 text-white" />,
    color: "from-indigo-600 to-blue-500"
  },
  {
    title: "Alta Performance",
    description: "Arquitetura moderna que garante respostas instantâneas mesmo nos dias de maior movimento.",
    icon: <Zap className="w-7 h-7 text-white" />,
    color: "from-amber-500 to-yellow-500"
  }
];
