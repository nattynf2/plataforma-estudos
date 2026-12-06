// AWS Certified Cloud Practitioner (CLF-C02): domínios e lições.
// Baseado no guia oficial do exame (versão 1.3, outubro de 2026):
// https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html
window.Plataforma = window.Plataforma || { modulos: {} };
window.Plataforma.aws = window.Plataforma.aws || {};
{
  const A = window.Plataforma.aws;

  A.exame = { questoes: 65, pontuadas: 50, minutos: 90, aprovacao: 700, preco: '100 USD', versao: 'CLF-C02' };

  A.dominios = [
    { n: 1, nome: 'Conceitos de nuvem', peso: 24, cor: 'lilas' },
    { n: 2, nome: 'Segurança e conformidade', peso: 30, cor: 'rosa' },
    { n: 3, nome: 'Tecnologia e serviços', peso: 34, cor: 'menta' },
    { n: 4, nome: 'Cobrança, preços e suporte', peso: 12, cor: 'manteiga' }
  ];

  const dica = t => `<p class="aws-dica"><b>Na prova:</b> ${t}</p>`;
  const tabela = linhas => `<div class="scroll"><table class="aws-tab"><thead><tr><th>Serviço ou conceito</th><th>Para que serve</th></tr></thead><tbody>${linhas.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table></div>`;

  A.licoes = [
    // ---------------- Domínio 1 ----------------
    { id: '1.1', d: 1, titulo: 'Benefícios da nuvem AWS', min: 6, html: `
      <p>Computação em nuvem é usar TI (servidores, armazenamento, bancos de dados, rede, software) <b>sob demanda, pela internet, pagando pelo que usar</b>. Em vez de comprar e manter um data center, você aluga capacidade da AWS.</p>
      <h3>As 6 vantagens clássicas da nuvem</h3>
      <ol>
        <li><b>Trocar despesa fixa (CapEx) por despesa variável (OpEx):</b> sem comprar servidores antes; paga só o consumo.</li>
        <li><b>Economia de escala:</b> a AWS compra em volume gigantesco e repassa preços menores.</li>
        <li><b>Parar de adivinhar capacidade:</b> aumenta ou diminui conforme a demanda real.</li>
        <li><b>Mais velocidade e agilidade:</b> recursos novos em minutos, não semanas. Experimentar fica barato.</li>
        <li><b>Parar de gastar dinheiro com data center:</b> foco no seu produto, não em racks, energia e refrigeração.</li>
        <li><b>Ficar global em minutos:</b> implantar em várias Regiões do mundo, perto dos usuários.</li>
      </ol>
      <h3>Palavras que caem muito</h3>
      ${tabela([
        ['Elasticidade', 'Aumentar e diminuir recursos <b>automaticamente</b> conforme a demanda (ex.: Auto Scaling).'],
        ['Escalabilidade', 'Capacidade de crescer para atender mais carga (vertical: máquina maior; horizontal: mais máquinas).'],
        ['Alta disponibilidade', 'Continuar funcionando mesmo se algo falhar, usando várias Zonas de Disponibilidade.'],
        ['Agilidade', 'Rapidez para experimentar, lançar e mudar. Reduz o tempo e o custo de errar.'],
        ['Tolerância a falhas', 'O sistema continua operando sem interrupção quando um componente falha.']
      ])}
      ${dica('se a pergunta fala em "pagar só pelo que usa" ou "sem investimento inicial", a resposta é a troca de CapEx por OpEx. "Ajustar automaticamente à demanda" é elasticidade.')}` },

    { id: '1.2', d: 1, titulo: 'Well-Architected Framework', min: 7, html: `
      <p>O <b>AWS Well-Architected Framework</b> reúne boas práticas para construir sistemas na nuvem. Ele tem <b>6 pilares</b>. A ferramenta gratuita <b>AWS Well-Architected Tool</b> revisa suas cargas de trabalho com base neles.</p>
      ${tabela([
        ['Excelência operacional', 'Rodar e monitorar sistemas e melhorar processos continuamente. Ex.: infraestrutura como código, mudanças pequenas e frequentes, aprender com falhas.'],
        ['Segurança', 'Proteger dados, sistemas e ativos. Ex.: privilégio mínimo, rastreabilidade, criptografia, proteger em todas as camadas.'],
        ['Confiabilidade', 'Funcionar corretamente e <b>se recuperar de falhas</b>. Ex.: recuperação automática, escalar horizontalmente, testar recuperação.'],
        ['Eficiência de performance', 'Usar recursos de computação com eficiência conforme a demanda muda. Ex.: serverless, ficar global em minutos, experimentar mais.'],
        ['Otimização de custos', 'Entregar valor com o menor custo. Ex.: pagar pelo consumo, rightsizing, medir eficiência.'],
        ['Sustentabilidade', 'Reduzir o impacto ambiental. Ex.: maximizar a utilização, usar serviços gerenciados, entender seu impacto.']
      ])}
      ${dica('diferencie <b>confiabilidade</b> (recuperar de falhas, disponibilidade) de <b>eficiência de performance</b> (escolher o recurso certo e escalar bem). "Reduzir consumo de energia" é sustentabilidade, não custo.')}` },

    { id: '1.3', d: 1, titulo: 'Migração e Cloud Adoption Framework', min: 8, html: `
      <p>O <b>AWS Cloud Adoption Framework (AWS CAF)</b> orienta empresas na jornada para a nuvem. Ele organiza as capacidades em <b>6 perspectivas</b>:</p>
      ${tabela([
        ['Negócios (Business)', 'Garantir que o investimento em nuvem acelere resultados de negócio.'],
        ['Pessoas (People)', 'Cultura, treinamento e mudança organizacional.'],
        ['Governança (Governance)', 'Orquestrar iniciativas, maximizar benefícios e reduzir riscos.'],
        ['Plataforma (Platform)', 'Construir uma plataforma de nuvem escalável e híbrida.'],
        ['Segurança (Security)', 'Confidencialidade, integridade e disponibilidade de dados e cargas.'],
        ['Operações (Operations)', 'Entregar os serviços de nuvem no nível que o negócio precisa.']
      ])}
      <p>Benefícios do CAF citados no guia: <b>menor risco de negócio, melhor desempenho ESG (ambiental, social e governança), aumento de receita e aumento da eficiência operacional</b>.</p>
      <h3>As estratégias de migração (os "7 Rs")</h3>
      ${tabela([
        ['Rehost ("lift and shift")', 'Mover como está, sem mudanças. Rápido. Ferramenta: AWS Application Migration Service.'],
        ['Replatform ("lift, tinker and shift")', 'Pequenos ajustes para aproveitar a nuvem, ex.: trocar o banco por Amazon RDS.'],
        ['Refactor / Re-architect', 'Reescrever para ser nativo de nuvem (ex.: serverless). Mais esforço, mais benefício.'],
        ['Repurchase', 'Trocar por um produto SaaS (ex.: CRM próprio por um CRM em nuvem).'],
        ['Relocate', 'Mover em massa para a nuvem sem comprar hardware novo (ex.: VMware Cloud on AWS).'],
        ['Retain', 'Manter onde está por enquanto.'],
        ['Retire', 'Desligar o que não é mais necessário.']
      ])}
      <h3>Serviços de migração</h3>
      ${tabela([
        ['AWS Application Discovery Service', 'Descobre servidores e dependências do data center para planejar a migração.'],
        ['Migration Evaluator', 'Cria um caso de negócio com estimativa de custo da migração.'],
        ['AWS Migration Hub', 'Painel central para acompanhar o progresso das migrações.'],
        ['AWS Application Migration Service', 'Migra servidores (rehost) com replicação contínua.'],
        ['AWS Database Migration Service (DMS)', 'Migra bancos de dados com pouca parada, inclusive replicação contínua.'],
        ['AWS Schema Conversion Tool (SCT)', 'Converte o esquema entre motores diferentes (ex.: Oracle para PostgreSQL).']
      ])}
      ${dica('"migrar sem alterar nada, o mais rápido possível" é rehost. "Trocar o banco para um gerenciado" é replatform. Migração entre motores de banco diferentes usa SCT + DMS.')}` },

    { id: '1.4', d: 1, titulo: 'Economia da nuvem', min: 6, html: `
      <p>Na nuvem, os custos passam de <b>fixos</b> (comprar servidores, licenças, prédio) para <b>variáveis</b> (pagar pelo uso). Isso reduz o risco de comprar demais ou de menos.</p>
      <h3>Custos de um data center próprio (on-premises)</h3>
      <p>Hardware, energia, refrigeração, espaço físico, segurança física, rede, licenças e a equipe para manter tudo. Muitos são custos "escondidos" quando se compara com a nuvem. O cálculo completo se chama <b>TCO (custo total de propriedade)</b>.</p>
      ${tabela([
        ['Rightsizing', 'Escolher o tamanho certo de recurso para a carga real. Instância superdimensionada é dinheiro jogado fora. Ajuda: AWS Compute Optimizer.'],
        ['BYOL (traga sua licença)', 'Usar licenças que você já tem (ex.: Windows Server, SQL Server). Pode exigir Dedicated Hosts.'],
        ['Licença incluída', 'O preço da instância já inclui a licença do software. Simples, sem gerenciar licenças.'],
        ['Automação', 'Menos trabalho manual, menos erros, entregas mais rápidas e repetíveis (ex.: CloudFormation).'],
        ['Economia de escala', 'Quanto mais clientes usam a AWS, menores ficam os preços para todos.']
      ])}
      ${dica('"custos de energia e refrigeração deixam de ser do cliente" é benefício da nuvem. Rightsizing = ajustar o tamanho à necessidade, não "comprar o maior por segurança".')}` },

    // ---------------- Domínio 2 ----------------
    { id: '2.1', d: 2, titulo: 'Modelo de responsabilidade compartilhada', min: 8, html: `
      <p>É o tema mais cobrado do domínio de segurança. Resumo em uma frase:</p>
      <div class="formula">AWS cuida da segurança <b>DA</b> nuvem. O cliente cuida da segurança <b>NA</b> nuvem.</div>
      ${tabela([
        ['AWS (DA nuvem)', 'Data centers e segurança física, hardware, rede global, infraestrutura de virtualização (hypervisor), Regiões, AZs e edge locations.'],
        ['Cliente (NA nuvem)', 'Seus dados, gerenciamento de usuários e permissões (IAM), configuração de security groups, criptografia dos dados, sistema operacional convidado e aplicações no EC2.'],
        ['Compartilhado', 'Gerenciamento de patches (AWS na infraestrutura, cliente no SO e apps), gerenciamento de configuração, treinamento e conscientização.']
      ])}
      <h3>A divisão muda conforme o serviço</h3>
      ${tabela([
        ['Amazon EC2 (IaaS)', 'Cliente atualiza o sistema operacional, instala patches, configura firewall (security group) e cuida da aplicação.'],
        ['Amazon RDS (gerenciado)', 'AWS aplica patches no SO e no motor do banco, faz backups automáticos. Cliente cuida de usuários do banco, dados e acesso de rede.'],
        ['AWS Lambda (serverless)', 'AWS cuida de servidores, SO e runtime. Cliente cuida do código, das permissões e dos dados.']
      ])}
      ${dica('quanto mais gerenciado o serviço, mais responsabilidade é da AWS. Mas <b>os dados e quem tem acesso a eles são sempre do cliente</b>.')}` },

    { id: '2.2', d: 2, titulo: 'Segurança, governança e conformidade', min: 9, html: `
      <h3>Onde achar informações de conformidade</h3>
      <p><b>AWS Artifact</b>: portal de autoatendimento com os <b>relatórios de conformidade da AWS</b> (SOC, ISO, PCI) e acordos (como o BAA para dados de saúde). A AWS segue programas de conformidade de vários países e setores; o cliente continua responsável por usar os serviços de forma conforme.</p>
      <h3>Criptografia</h3>
      ${tabela([
        ['Em trânsito', 'Protege dados enquanto viajam pela rede (TLS/HTTPS). Certificados: AWS Certificate Manager (ACM).'],
        ['Em repouso', 'Protege dados armazenados (S3, EBS, RDS). Chaves: AWS Key Management Service (KMS).'],
        ['AWS KMS', 'Cria e gerencia chaves de criptografia, integrado à maioria dos serviços.'],
        ['AWS CloudHSM', 'Módulo de segurança de hardware dedicado, para quem precisa controlar o hardware das chaves.']
      ])}
      <h3>Logs, monitoramento e auditoria</h3>
      ${tabela([
        ['AWS CloudTrail', '<b>Quem fez o quê, quando e de onde</b>: registra chamadas de API na conta. Auditoria.'],
        ['Amazon CloudWatch', 'Métricas, logs e alarmes de desempenho dos recursos. Monitoramento.'],
        ['AWS Config', 'Histórico das <b>configurações</b> dos recursos e regras de conformidade ("este bucket está público?").'],
        ['Relatórios de acesso', 'Relatório de credenciais do IAM e último acesso aos serviços, para revisar permissões.']
      ])}
      <h3>Serviços que ajudam a proteger recursos</h3>
      ${tabela([
        ['Amazon GuardDuty', 'Detecção de ameaças inteligente: analisa logs (CloudTrail, VPC Flow Logs, DNS) e encontra atividade maliciosa.'],
        ['Amazon Inspector', 'Varredura automática de <b>vulnerabilidades</b> em EC2, imagens de contêiner e Lambda.'],
        ['AWS Security Hub', 'Painel central que reúne alertas de segurança e verifica boas práticas.'],
        ['Amazon Macie', 'Descobre <b>dados sensíveis</b> (como dados pessoais) no Amazon S3.'],
        ['Amazon Detective', 'Investiga a causa raiz de achados de segurança.'],
        ['AWS Shield', 'Proteção contra ataques <b>DDoS</b>.']
      ])}
      ${dica('CloudTrail = auditoria de ações (API). CloudWatch = desempenho e alarmes. Config = configuração e conformidade. Relatórios de conformidade da AWS = Artifact.')}` },

    { id: '2.3', d: 2, titulo: 'Gerenciamento de acesso (IAM)', min: 9, html: `
      <p>O <b>AWS Identity and Access Management (IAM)</b> controla <b>quem</b> pode acessar <b>o quê</b> na conta. É gratuito e global.</p>
      ${tabela([
        ['Usuário', 'Uma pessoa ou aplicação com credenciais de longo prazo.'],
        ['Grupo', 'Conjunto de usuários que recebe as mesmas permissões (ex.: "Financeiro").'],
        ['Função (role)', 'Permissões temporárias assumidas por serviços, aplicações ou usuários de outra conta. Melhor que guardar chaves.'],
        ['Política (policy)', 'Documento JSON que permite ou nega ações. Gerenciada pela AWS, gerenciada pelo cliente ou inline.'],
        ['Privilégio mínimo', 'Dar só as permissões necessárias para a tarefa. Princípio central da segurança.']
      ])}
      <h3>Usuário raiz (root)</h3>
      <p>É o e-mail que criou a conta e tem acesso total. Boas práticas: <b>ativar MFA, não criar chaves de acesso para ele e não usá-lo no dia a dia</b>. Algumas tarefas só ele faz: alterar configurações da conta (nome, e-mail, senha do root), fechar a conta, mudar o plano de suporte, restaurar permissões de administrador do IAM e algumas tarefas de cobrança.</p>
      <h3>Autenticação e credenciais</h3>
      ${tabela([
        ['MFA', 'Segundo fator além da senha (aplicativo, chave física). Sempre no root.'],
        ['Chaves de acesso', 'Para acesso programático (CLI, SDK). Nunca colocar no código; trocar regularmente.'],
        ['Política de senha', 'Regras de complexidade e expiração para usuários do IAM.'],
        ['AWS IAM Identity Center', 'Login único (SSO) para várias contas e aplicações. Recomendado para pessoas.'],
        ['Federação', 'Usar um provedor de identidade externo (ex.: Active Directory corporativo) para entrar na AWS.'],
        ['Função entre contas', 'Acesso a outra conta AWS assumindo uma role, sem criar usuário lá.'],
        ['AWS Secrets Manager', 'Guarda e <b>rotaciona automaticamente</b> senhas de banco, chaves de API e outros segredos.'],
        ['Systems Manager Parameter Store', 'Guarda parâmetros de configuração e segredos simples.'],
        ['Amazon Cognito', 'Login e cadastro de usuários finais em aplicativos web e mobile.']
      ])}
      ${dica('"aplicação no EC2 precisa acessar o S3" → use uma <b>função IAM</b>, não chaves de acesso. "Rotação automática de senha de banco" → Secrets Manager.')}` },

    { id: '2.4', d: 2, titulo: 'Recursos e serviços de segurança', min: 6, html: `
      ${tabela([
        ['AWS WAF', 'Firewall de aplicação web: bloqueia ataques como SQL injection e cross-site scripting, e filtra por IP ou país. Funciona com CloudFront, ALB e API Gateway.'],
        ['AWS Shield Standard', 'Proteção DDoS <b>automática e gratuita</b> para todos os clientes.'],
        ['AWS Shield Advanced', 'Proteção DDoS paga e avançada, com equipe de resposta e proteção de custos durante ataques.'],
        ['AWS Firewall Manager', 'Gerencia regras de WAF, Shield e security groups em <b>várias contas</b> da organização.'],
        ['Amazon GuardDuty', 'Detecção contínua de ameaças a partir de logs.'],
        ['AWS Trusted Advisor', 'Recomendações automáticas, incluindo verificações de segurança (ex.: MFA no root, portas abertas).'],
        ['AWS Marketplace', 'Catálogo com produtos de segurança de terceiros (firewalls, antivírus) prontos para usar na AWS.'],
        ['AWS Resource Access Manager (RAM)', 'Compartilha recursos com outras contas de forma segura.']
      ])}
      <h3>Onde a AWS publica informações de segurança</h3>
      <p><b>AWS Security Center</b> (centro de segurança), <b>AWS Security Blog</b>, <b>AWS Knowledge Center</b> (perguntas frequentes de suporte), documentação e boletins de segurança.</p>
      ${dica('ataque SQL injection → WAF. Ataque DDoS → Shield. Regras centralizadas em muitas contas → Firewall Manager. Produto de terceiro → Marketplace.')}` },

    // ---------------- Domínio 3 ----------------
    { id: '3.1', d: 3, titulo: 'Formas de implantar e operar', min: 6, html: `
      ${tabela([
        ['AWS Management Console', 'Interface web. Bom para tarefas pontuais, aprender e visualizar.'],
        ['AWS CLI', 'Linha de comando. Bom para scripts e automação.'],
        ['SDKs', 'Bibliotecas para chamar a AWS a partir do código (Python, Java, JavaScript...).'],
        ['APIs', 'Tudo na AWS é uma chamada de API; Console, CLI e SDKs usam as APIs por baixo.'],
        ['Infraestrutura como código (IaC)', 'Descrever a infraestrutura em arquivos e criá-la de forma <b>repetível</b>. Serviço: AWS CloudFormation.'],
        ['AWS Elastic Beanstalk', 'Você envia o código e a AWS cuida da capacidade, balanceamento, escala e monitoramento (PaaS).'],
        ['Amazon Lightsail', 'Servidores virtuais simples com preço fixo mensal, para sites e apps pequenos.']
      ])}
      <h3>Modelos de implantação</h3>
      ${tabela([
        ['Nuvem (cloud)', 'Tudo roda na nuvem.'],
        ['Híbrido', 'Parte na nuvem e parte no data center próprio, conectados. Ex.: AWS Outposts leva hardware da AWS para o seu data center.'],
        ['On-premises (nuvem privada)', 'Tudo no data center próprio, com tecnologias de virtualização.']
      ])}
      ${dica('tarefa única → Console. Tarefa repetível e padronizada em vários ambientes → IaC com CloudFormation.')}` },

    { id: '3.2', d: 3, titulo: 'Infraestrutura global', min: 7, html: `
      ${tabela([
        ['Região', 'Área geográfica com <b>várias Zonas de Disponibilidade</b>, isolada das outras Regiões.'],
        ['Zona de Disponibilidade (AZ)', 'Um ou mais data centers com energia, rede e refrigeração independentes. AZs da mesma Região são ligadas por rede de baixa latência e <b>não compartilham pontos únicos de falha</b>.'],
        ['Edge location (ponto de presença)', 'Locais em muitas cidades usados pelo CloudFront (cache), Route 53 e Global Accelerator para ficar perto do usuário.'],
        ['Local Zones', 'Extensão de uma Região perto de grandes cidades, para latência muito baixa.'],
        ['AWS Outposts', 'Infraestrutura AWS dentro do seu data center.']
      ])}
      <h3>Como escolher uma Região</h3>
      <p>1) <b>Conformidade e soberania de dados</b> (leis que exigem os dados no país); 2) <b>proximidade dos clientes</b> (latência); 3) <b>serviços disponíveis</b> na Região; 4) <b>preço</b> (varia por Região).</p>
      <h3>Alta disponibilidade e recuperação</h3>
      <p>Para alta disponibilidade, distribua a aplicação em <b>várias AZs</b>. Use <b>várias Regiões</b> para recuperação de desastres, continuidade de negócios, baixa latência para usuários no mundo todo ou exigências de soberania de dados.</p>
      ${dica('"sobreviver à falha de um data center" → várias AZs. "Sobreviver a um desastre em uma região inteira" → várias Regiões. Conteúdo mais rápido para usuários distantes → edge locations com CloudFront.')}` },

    { id: '3.3', d: 3, titulo: 'Computação', min: 9, html: `
      <h3>Amazon EC2: tipos de instância</h3>
      ${tabela([
        ['Uso geral', 'Equilíbrio de CPU, memória e rede. Servidores web, repositórios de código.'],
        ['Otimizada para computação', 'Muita CPU: processamento em lote, servidores de jogos, codificação de mídia, HPC.'],
        ['Otimizada para memória', 'Muita RAM: bancos de dados em memória, análise de dados em tempo real.'],
        ['Otimizada para armazenamento', 'Leitura e escrita muito rápidas em disco local: data warehouses, bancos NoSQL.'],
        ['Computação acelerada', 'GPUs e chips especiais: machine learning, gráficos.']
      ])}
      <h3>Escalar e distribuir</h3>
      ${tabela([
        ['Amazon EC2 Auto Scaling / AWS Auto Scaling', 'Adiciona ou remove instâncias conforme a demanda: <b>elasticidade</b>.'],
        ['Elastic Load Balancing (ELB)', 'Distribui o tráfego entre várias instâncias e AZs e verifica a saúde delas. Tipos: Application, Network e Gateway Load Balancer.']
      ])}
      <h3>Contêineres e serverless</h3>
      ${tabela([
        ['Amazon ECS', 'Orquestrador de contêineres próprio da AWS.'],
        ['Amazon EKS', 'Kubernetes gerenciado.'],
        ['Amazon ECR', 'Registro para guardar imagens de contêiner.'],
        ['AWS Fargate', 'Rodar contêineres <b>sem gerenciar servidores</b> (funciona com ECS e EKS).'],
        ['AWS Lambda', 'Rodar código em resposta a eventos, sem servidores, pagando por milissegundo de execução. Limite de 15 minutos por execução.'],
        ['AWS Batch', 'Executa grandes volumes de trabalhos em lote.'],
        ['Amazon Lightsail / Elastic Beanstalk', 'Opções simplificadas para publicar aplicações.']
      ])}
      ${dica('"já usamos Kubernetes" → EKS. "Contêiner sem gerenciar servidor" → Fargate. "Código acionado por evento, sem servidor" → Lambda. "Distribuir tráfego" → load balancer.')}` },

    { id: '3.4', d: 3, titulo: 'Bancos de dados', min: 8, html: `
      ${tabela([
        ['Amazon RDS', 'Banco <b>relacional</b> gerenciado: MySQL, PostgreSQL, MariaDB, Oracle, SQL Server. AWS faz backups, patches e Multi-AZ.'],
        ['Amazon Aurora', 'Relacional da AWS compatível com MySQL e PostgreSQL, com alto desempenho e dados replicados em várias AZs.'],
        ['Amazon DynamoDB', '<b>NoSQL</b> chave-valor e documentos, serverless, latência de milissegundos em qualquer escala.'],
        ['Amazon ElastiCache', 'Cache <b>em memória</b> para acelerar aplicações e reduzir carga no banco.'],
        ['Amazon DocumentDB', 'Banco de documentos compatível com MongoDB.'],
        ['Amazon Neptune', 'Banco de dados de <b>grafos</b>: redes sociais, recomendações, detecção de fraude.'],
        ['Amazon Redshift', 'Data warehouse para análises (consultas analíticas sobre grandes volumes).']
      ])}
      <h3>Banco no EC2 ou gerenciado?</h3>
      <p><b>No EC2</b>, você tem controle total, mas cuida de instalação, patches, backups e alta disponibilidade. Use quando precisa de acesso ao sistema operacional ou de um motor não suportado. <b>Gerenciado (RDS, Aurora, DynamoDB)</b> tira esse trabalho de você.</p>
      <h3>Migração de bancos</h3>
      <p><b>AWS DMS</b> migra os dados com a origem funcionando (pouca parada). <b>AWS SCT</b> converte o esquema quando os motores são diferentes.</p>
      ${dica('relacional/SQL → RDS ou Aurora. Chave-valor, escala enorme, serverless → DynamoDB. Cache → ElastiCache. Grafos → Neptune. Análise de petabytes → Redshift.')}` },

    { id: '3.5', d: 3, titulo: 'Redes', min: 9, html: `
      <h3>Amazon VPC: sua rede privada na AWS</h3>
      ${tabela([
        ['Sub-rede pública', 'Tem rota para o Internet Gateway; recursos acessíveis pela internet (ex.: servidor web).'],
        ['Sub-rede privada', 'Sem acesso direto da internet (ex.: banco de dados).'],
        ['Internet Gateway', 'Conecta a VPC à internet.'],
        ['NAT Gateway', 'Deixa recursos da sub-rede privada <b>saírem</b> para a internet sem serem acessados de fora.'],
        ['Security group', 'Firewall da <b>instância</b>. Só regras de permitir. <b>Stateful</b> (a resposta volta automaticamente).'],
        ['Network ACL', 'Firewall da <b>sub-rede</b>. Regras de permitir e negar. <b>Stateless</b> (precisa liberar ida e volta).'],
        ['Amazon Inspector', 'Avalia vulnerabilidades e exposição de rede das instâncias.']
      ])}
      <h3>Outros serviços de rede</h3>
      ${tabela([
        ['Amazon Route 53', 'DNS gerenciado: registra domínios, traduz nomes em IPs, faz roteamento (latência, geolocalização, failover) e verificações de saúde.'],
        ['Amazon CloudFront', 'CDN: entrega conteúdo com cache nas edge locations, perto do usuário.'],
        ['AWS Global Accelerator', 'Melhora desempenho e disponibilidade usando a rede global da AWS e IPs fixos.'],
        ['AWS Direct Connect', 'Conexão <b>física dedicada e privada</b> do seu data center até a AWS. Mais consistente, não passa pela internet.'],
        ['AWS Site-to-Site VPN', 'Túnel criptografado <b>pela internet</b> entre seu data center e a VPC. Rápido de configurar.'],
        ['AWS Client VPN', 'VPN para pessoas (notebooks) acessarem a AWS.'],
        ['AWS Transit Gateway', 'Hub central que conecta muitas VPCs e redes locais.'],
        ['AWS PrivateLink', 'Acesso privado a serviços sem passar pela internet.'],
        ['Amazon API Gateway', 'Criar, publicar e proteger APIs.']
      ])}
      ${dica('conexão privada e consistente → Direct Connect. Conexão rápida e barata, criptografada pela internet → Site-to-Site VPN. Nível da instância → security group; nível da sub-rede → network ACL.')}` },

    { id: '3.6', d: 3, titulo: 'Armazenamento', min: 9, html: `
      <h3>Amazon S3: armazenamento de objetos</h3>
      <p>Guarda arquivos (objetos) em buckets, com durabilidade de 11 noves (99,999999999%). Usos: backups, sites estáticos, data lakes, mídia.</p>
      ${tabela([
        ['S3 Standard', 'Dados acessados com frequência.'],
        ['S3 Intelligent-Tiering', 'Padrão de acesso desconhecido ou que muda: move entre camadas automaticamente.'],
        ['S3 Standard-IA', 'Acesso pouco frequente, mas com leitura imediata quando preciso.'],
        ['S3 One Zone-IA', 'Pouco frequente, em uma única AZ (mais barato, menos resiliente). Dados que podem ser recriados.'],
        ['S3 Glacier Instant Retrieval', 'Arquivo acessado raramente (ex.: uma vez por trimestre) mas com leitura em milissegundos.'],
        ['S3 Glacier Flexible Retrieval', 'Arquivo com recuperação de minutos a horas.'],
        ['S3 Glacier Deep Archive', 'O mais barato; recuperação em até 12 horas. Retenção de anos (conformidade).'],
        ['Políticas de ciclo de vida', 'Movem objetos de classe ou apagam automaticamente depois de X dias.']
      ])}
      <h3>Bloco e arquivos</h3>
      ${tabela([
        ['Amazon EBS', 'Disco (bloco) para uma instância EC2, persistente, na mesma AZ. Snapshots para backup.'],
        ['Instance store', 'Disco físico temporário do host. <b>Os dados se perdem</b> quando a instância é parada ou encerrada.'],
        ['Amazon EFS', 'Sistema de arquivos compartilhado (NFS) para muitas instâncias Linux, cresce sozinho, multi-AZ.'],
        ['Amazon FSx', 'Sistemas de arquivos gerenciados: Windows File Server, Lustre (alto desempenho), NetApp ONTAP, OpenZFS.'],
        ['AWS Storage Gateway', 'Armazenamento <b>híbrido</b>: dá ao data center acesso a armazenamento na nuvem com cache local.'],
        ['AWS Backup', 'Backup centralizado e automatizado de vários serviços (EBS, RDS, DynamoDB, EFS...).'],
        ['AWS Elastic Disaster Recovery', 'Recuperação de desastres de servidores com replicação contínua.']
      ])}
      ${dica('objetos/arquivos pela web → S3. Disco de uma instância → EBS. Pasta compartilhada entre várias instâncias Linux → EFS. Windows → FSx for Windows. Arquivar por anos ao menor custo → Glacier Deep Archive.')}` },

    { id: '3.7', d: 3, titulo: 'IA, machine learning e análise de dados', min: 8, html: `
      <h3>IA e machine learning</h3>
      ${tabela([
        ['Amazon SageMaker AI', 'Construir, treinar e implantar modelos de machine learning próprios.'],
        ['Amazon Lex', 'Chatbots com voz e texto (conversas).'],
        ['Amazon Polly', 'Texto para <b>fala</b>.'],
        ['Amazon Transcribe', 'Fala para <b>texto</b>.'],
        ['Amazon Translate', 'Tradução de idiomas.'],
        ['Amazon Comprehend', 'Entender texto: sentimento, entidades, palavras-chave.'],
        ['Amazon Rekognition', 'Analisar <b>imagens e vídeos</b>: rostos, objetos, conteúdo impróprio.'],
        ['Amazon Textract', 'Extrair texto e dados de <b>documentos</b> digitalizados e formulários.'],
        ['Amazon Q', 'Assistente de IA generativa para trabalho e desenvolvimento.']
      ])}
      <h3>Análise de dados</h3>
      ${tabela([
        ['Amazon Athena', 'Consultas <b>SQL diretamente nos dados do S3</b>, serverless, paga por consulta.'],
        ['Amazon Kinesis', 'Coleta e processa <b>dados em streaming</b> em tempo real (cliques, sensores, logs).'],
        ['AWS Glue', 'ETL serverless (extrair, transformar e carregar) e catálogo de dados.'],
        ['Amazon EMR', 'Big data com Hadoop, Spark e outros frameworks.'],
        ['Amazon Redshift', 'Data warehouse para análises.'],
        ['Amazon OpenSearch Service', 'Busca e análise de logs.'],
        ['Amazon Quick', 'Painéis e relatórios de BI (antigo Amazon QuickSight).']
      ])}
      ${dica('transcrever ligações → Transcribe. Ler o texto em voz alta → Polly. Analisar sentimento de avaliações → Comprehend. Ler notas fiscais digitalizadas → Textract. SQL em arquivos do S3 → Athena. Streaming em tempo real → Kinesis.')}` },

    { id: '3.8', d: 3, titulo: 'Outros serviços que caem', min: 8, html: `
      ${tabela([
        ['Amazon SNS', 'Notificações <b>pub/sub</b>: envia mensagens a muitos assinantes (e-mail, SMS, Lambda). "Avise todo mundo".'],
        ['Amazon SQS', '<b>Fila</b> de mensagens para desacoplar partes da aplicação. "Guarde até alguém processar".'],
        ['Amazon EventBridge', 'Barramento de eventos: reage a eventos de serviços AWS, SaaS e apps, e agenda tarefas.'],
        ['AWS Step Functions', 'Orquestra etapas de um fluxo de trabalho.'],
        ['Amazon Connect', 'Central de atendimento (contact center) na nuvem.'],
        ['Amazon SES', 'Envio de e-mails em massa (marketing, transacionais).'],
        ['AWS CodeBuild', 'Compila e testa código.'],
        ['AWS CodePipeline', 'Automatiza a esteira de entrega contínua (CI/CD).'],
        ['AWS X-Ray', 'Rastreia requisições em aplicações distribuídas para achar gargalos e erros.'],
        ['Amazon WorkSpaces', 'Desktops virtuais na nuvem.'],
        ['Amazon AppStream 2.0', 'Transmite <b>aplicações</b> de desktop para o navegador do usuário.'],
        ['Amazon WorkSpaces Secure Browser', 'Navegador seguro para acessar sites internos.'],
        ['AWS Amplify', 'Criar e hospedar apps web e mobile (frontend) rapidamente.'],
        ['AWS IoT Core', 'Conectar e gerenciar dispositivos IoT.'],
        ['AWS Organizations', 'Gerenciar várias contas com cobrança consolidada e políticas (SCPs).'],
        ['AWS Control Tower', 'Monta e governa um ambiente com várias contas seguindo boas práticas.'],
        ['AWS Systems Manager', 'Gerencia e opera servidores em escala (patches, comandos, inventário).'],
        ['AWS Service Catalog', 'Catálogo de produtos de TI aprovados que os times podem criar.'],
        ['AWS License Manager', 'Controla o uso de licenças de software.'],
        ['Service Quotas', 'Vê e pede aumento dos limites de serviço.'],
        ['AWS Compute Optimizer', 'Recomenda o tamanho ideal de recursos (rightsizing).']
      ])}
      ${dica('mensagem para muitos destinos ao mesmo tempo → SNS. Desacoplar com fila → SQS. Desktop virtual → WorkSpaces. Só um aplicativo no navegador → AppStream 2.0. Esteira CI/CD → CodePipeline.')}` },

    // ---------------- Domínio 4 ----------------
    { id: '4.1', d: 4, titulo: 'Modelos de preço', min: 9, html: `
      <h3>Opções de compra do EC2</h3>
      ${tabela([
        ['On-Demand', 'Paga por segundo/hora, sem compromisso. Cargas curtas, imprevisíveis, testes.'],
        ['Reserved Instances (RI)', 'Compromisso de 1 ou 3 anos para uma configuração; até cerca de 72% de desconto. Standard (maior desconto) ou Convertible (pode trocar família). Pagamento: total, parcial ou nenhum adiantado.'],
        ['Savings Plans', 'Compromisso de gasto por hora (US$/hora) por 1 ou 3 anos. Compute Savings Plans valem para EC2, Fargate e Lambda, em qualquer Região.'],
        ['Spot Instances', 'Capacidade ociosa com até 90% de desconto, mas <b>pode ser interrompida</b> com aviso de 2 minutos. Cargas flexíveis e tolerantes a falhas.'],
        ['Dedicated Hosts', 'Servidor físico inteiro para você. Licenças por socket/núcleo (BYOL) e exigências de conformidade.'],
        ['Dedicated Instances', 'Instâncias em hardware dedicado à sua conta, sem controle do host.'],
        ['Capacity Reservations', 'Reserva capacidade On-Demand numa AZ específica, sem compromisso de prazo.']
      ])}
      <p><b>Flexibilidade das RIs:</b> RIs regionais podem ser aplicadas a qualquer AZ da Região e a tamanhos diferentes da mesma família (Linux). Em uma <b>AWS Organizations</b> com cobrança consolidada, os descontos de RIs e Savings Plans são compartilhados entre as contas.</p>
      <h3>Transferência de dados</h3>
      <p>Dados <b>entrando</b> na AWS: geralmente <b>gratuito</b>. Dados <b>saindo</b> para a internet: <b>cobrado</b>. Entre Regiões: cobrado. Entre AZs: cobrado. Dentro da mesma AZ com IP privado: gratuito.</p>
      <h3>Armazenamento</h3>
      <p>No S3, você paga por GB armazenado por mês, por requisições e pela transferência de saída. Classes mais baratas (IA, Glacier) cobram pela recuperação dos dados.</p>
      ${dica('carga estável 24/7 por anos → RI ou Savings Plans. Pode parar a qualquer hora e é flexível → Spot. Curta e imprevisível → On-Demand. Licença por núcleo físico → Dedicated Host.')}` },

    { id: '4.2', d: 4, titulo: 'Cobrança, orçamento e custos', min: 7, html: `
      ${tabela([
        ['AWS Pricing Calculator', '<b>Estimar</b> o custo de uma arquitetura <b>antes</b> de usar.'],
        ['AWS Budgets', 'Definir orçamentos e receber <b>alertas</b> quando o gasto (real ou previsto) passar do limite.'],
        ['AWS Cost Explorer', '<b>Visualizar e analisar</b> gastos passados com gráficos e filtros, e prever gastos futuros.'],
        ['AWS Cost and Usage Report (CUR)', 'O relatório <b>mais detalhado</b> de custos e uso, entregue em um bucket S3.'],
        ['Tags de alocação de custos', 'Etiquetas (ex.: projeto=app-x) para dividir custos por time ou projeto. Podem ser geradas pela AWS ou definidas pelo usuário, e precisam ser ativadas no console de faturamento.'],
        ['AWS Organizations (cobrança consolidada)', 'Uma fatura para várias contas, soma o uso para <b>descontos por volume</b> e compartilha descontos de RI e Savings Plans.'],
        ['Nível gratuito (Free Tier)', 'Uso gratuito limitado de vários serviços, para testar.']
      ])}
      ${dica('"quanto vai custar?" → Pricing Calculator. "Me avise se passar de US$ 500" → Budgets. "Por que a conta subiu no mês passado?" → Cost Explorer. "Relatório detalhado linha a linha" → Cost and Usage Report.')}` },

    { id: '4.3', d: 4, titulo: 'Suporte e recursos técnicos', min: 8, html: `
      <h3>Planos de suporte (estrutura atual)</h3>
      ${tabela([
        ['Basic (gratuito)', 'Atendimento de conta e cobrança, documentação, whitepapers, AWS re:Post, AWS Health Dashboard e verificações principais do Trusted Advisor.'],
        ['AWS Business Support+', 'Suporte técnico 24/7 com assistência de IA e especialistas; resposta em até 30 minutos para casos críticos.'],
        ['AWS Enterprise Support', 'Para cargas de missão crítica: gerente técnico de conta (TAM) designado, resposta em até 15 minutos em casos críticos.'],
        ['AWS Unified Operations', 'O mais completo, com a resposta mais rápida (cerca de 5 minutos) para casos críticos.']
      ])}
      <p class="aws-obs">Os planos antigos Developer, Business e Enterprise On-Ramp estão sendo encerrados em 1º de janeiro de 2027, mas ainda aparecem em materiais de estudo. Se a questão citar "TAM designado", pense em Enterprise.</p>
      <h3>Ferramentas e recursos</h3>
      ${tabela([
        ['AWS Trusted Advisor', 'Recomendações em otimização de custos, performance, segurança, tolerância a falhas, limites de serviço e excelência operacional.'],
        ['AWS Health Dashboard', 'Eventos e manutenções da AWS que <b>afetam seus recursos</b>. Há também a AWS Health API.'],
        ['AWS Trust & Safety', 'Equipe para <b>denunciar abuso</b> de recursos da AWS (spam, ataques, phishing).'],
        ['AWS re:Post', 'Comunidade de perguntas e respostas.'],
        ['AWS Knowledge Center', 'Respostas às dúvidas mais comuns de clientes.'],
        ['AWS Prescriptive Guidance', 'Guias, padrões e estratégias testados para migração e modernização.'],
        ['AWS Partner Network (APN)', 'Parceiros: ISVs (fornecedores de software) e integradores de sistemas (consultorias). Benefícios para parceiros: treinamentos, certificações, eventos e descontos por volume.'],
        ['AWS Marketplace', 'Catálogo digital de software de terceiros, com cobrança na fatura da AWS e recursos de gestão de custos, governança e licenças.'],
        ['AWS Professional Services', 'Equipe de consultores da própria AWS para projetos.'],
        ['Arquitetos de soluções (Solutions Architects)', 'Especialistas da AWS que orientam no desenho de soluções.']
      ])}
      ${dica('"denunciar uso abusivo de IP da AWS" → Trust & Safety. "Ver eventos que afetam minha conta" → Health Dashboard. "Contratar consultoria para migrar" → parceiro APN ou AWS Professional Services.')}` }
  ];
}
