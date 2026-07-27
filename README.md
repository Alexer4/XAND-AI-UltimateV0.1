# XAND-AI-UltimateV0.1
XAND.AI is a tool designed to accomplish anything! It is a well-structured project ensuring that everyone can learn within their cognitive threshold, without feeling overwhelmed or bored.

# 🇺🇸 English Version

# About the Project

**XAND.AI** is a web application grounded in **adaptive learning**, designed specifically for **neurodivergent** students—particularly those with High Abilities/Giftednessb and Intellectual Disability.

The conventional educational system relies on a rigid structure that lacks the necessary tools for all individuals to learn. XAND.AI addresses this gap by focusing on evidence-based scientific research. It utilizes **adaptive scaffolding** (Vygotsky), **cognitive load management** (Sweller), and **progressive feedback** (VanLehn) to ensure that every neuroatypical profile can effectively learn.

# Main Architecture

To ensure maintainability and scalability, XAND.AI follows the **KISS principle** (Keep It Simple, Stupid) using a modular Monorepo architecture. The system is divided into four main logical modules:

- **XAND Data**: Responsible for data input and user perception (cognitive, physical, emotional states, and previous study history).
- **XAND Core**: The "brain" of the system. It takes user data and uses LLMs (via LangChain) to generate adaptive planning, defining what to do, when to do it, and how to teach.
- **XAND Execute**: Gets the job done. Features a real-time rules engine to handle procrastination, energy changes, and dynamic route recalculations.
- **XAND Intelligence**: Long-term learning layer that observes patterns over time to optimize focus periods and continuous adaptive personalization.

Tech Stack

Technologies were chosen to ensure high personalization capabilities with low operational costs:

Backend: **Python, FastAPI**
Frontend: **Next.js (React)**
Database & Auth: **Firebase (Firestore)**
Artificial Intelligence: **LangChain, Gemma (Google), ChromaDB (RAG)**
Accessibility: **Google TTS**
Folder Structure (Monorepo)
The repository is structured as follows:

xand-ai/
├── backend/               # FastAPI source code (Python)
│   ├── app/
│   │   ├── api/           # Endpoints and routes
│   │   ├── config/        # Configurations (Firebase, env variables)
│   │   ├── models/        # Data models (Pydantic)
│   │   └── main.py        # API entry point
│   └── requirements.txt
├── frontend/              # Next.js source code (TypeScript/React)
├── .gitignore
├── LICENSE                # Apache 2.0
└── README.md

# **Disclaimer**

The base code of this project is AI generated, and is constanly revised for humans. Besides, as XAND.AI relies in Artificial Inteligence Models (Like Gemma 4) for dinamic generation of content, all educational outputs, planning, or sugestion created by the system, is highly recommended being reviewed by a human, before applying.

License

Distributed as license Apache 2.0. Check the file "LICENSE" for more informations.

# 🇧🇷 Versão em Português

# Sobre o Projeto

**XAND.AI** é uma aplicação web fundamentada na **aprendizagem adaptativa**, voltada diretamente para estudantes **neurodivergentes**, especificamente aqueles com Altas Habilidades/Superdotação e Deficiência Intelectual.

O sistema educacional convencional depende de uma estrutura que não possui as ferramentas necessárias para o aprendizado de todos os indivíduos. O XAND.AI se preocupa com o aprendizado de perfis neuroatípicos, baseando-se em pesquisas científicas: **andaime adaptativo** (Vygotsky), gestão de **sobrecarga cognitiva** (Sweller) e **feedback progressivo** (VanLehn), garantindo que todos possam aprender.

# Arquitetura Principal

Para garantir a manutenibilidade e a escalabilidade do projeto, o XAND.AI segue o **princípio KISS** (Keep It Simple, Stupid) em uma arquitetura de Monorepo modular. O sistema está dividido em quatro módulos lógicos principais:

- **XAND Data**: Responsável pela entrada de dados e percepção do usuário (estado cognitivo, físico, emocional e histórico de estudos anteriores).
- **XAND Core**: O "cérebro" do sistema. Recebe os dados do usuário e utiliza LLMs (via LangChain) para gerar o planejamento adaptativo, definindo o quê, quando e como ensinar.
- **XAND Execute**: Garante a execução. Possui um motor de regras em tempo real para lidar com procrastinação, mudanças de energia e planejamento de novas rotas.
- **XAND Intelligence**: Camada de aprendizado de longo prazo que observa padrões ao longo do tempo para otimizar períodos de foco e personalização adaptativa contínua.

# Stack Tecnológica

As tecnologias foram escolhidas para garantir alta capacidade de personalização com baixo custo operacional:

Backend: **Python, FastAPI**
Frontend: **Next.js (React)**
Banco de Dados & Auth: **Firebase (Firestore)**
Inteligência Artificial: **LangChain, Gemma (Google), ChromaDB (RAG)**
Acessibilidade: **Google TTS**

Estrutura de Pastas (Monorepo)
O repositório está estruturado da seguinte forma:

xand-ai/
├── backend/               # Código fonte do FastAPI (Python)
│   ├── app/
│   │   ├── api/           # Endpoints e rotas
│   │   ├── config/        # Configurações (Firebase, variáveis de ambiente)
│   │   ├── models/        # Modelos de dados (Pydantic)
│   │   └── main.py        # Entry point da API
│   └── requirements.txt
├── frontend/              # Código fonte do Next.js (TypeScript/React)
├── .gitignore
├── LICENSE                # Apache 2.0
└── README.md

Aviso Legal

A base de código deste projeto foi gerada com a assistência de Inteligência Artificial e é continuamente revisada por humanos. Além disso, como o XAND.AI depende de modelos de IA (como o Gemma) para a geração dinâmica de conteúdo, qualquer saída educacional, planejamento ou sugestão produzida pelo sistema deve ser conferida e validada por um humano (educador/responsável) antes de ser aplicada aos estudantes.

Licença

Distribuído sob a licença Apache 2.0. Veja o arquivo LICENSE para mais informações. Versão final
