# Quidute Barber Shop

Aplicação de agendamento e gestão para barbearias. Este documento descreve a
regra de negócio esperada, os perfis do sistema e o fluxo que cada usuário deve
seguir.

> O projeto atual é uma demonstração de front-end. Persistência definitiva,
> autenticação, autorização e integrações externas deverão ser implementadas no
> backend.

## Aplicações do workspace

O workspace produz duas aplicações Angular independentes, mantendo a mesma identidade
visual e reaproveitando os modelos, serviços e páginas já implementados:

- `quidute-cliente`: início, agendamento e reservas do cliente.
- `quidute-gestao`: administração e área de trabalho do barbeiro.

Para desenvolvimento local:

```bash
npm run start:cliente  # http://localhost:4200
npm run start:gestao   # http://localhost:4201
```

Para gerar os dois artefatos de produção, execute `npm run build`. Separar os bundles
evita publicar telas administrativas no app do cliente. Essa separação complementa,
mas não substitui, a autorização por perfil que deverá ser aplicada pela API.

Enquanto o projeto usa `localStorage`, os builds devem ser publicados no mesmo domínio:
cliente em `/` e gestão em `/gestao/`. Assim, alterações de agenda continuam visíveis nas
duas aplicações. Com um backend real, essa restrição deixa de existir.

## Objetivo

Permitir que clientes reservem serviços em horários realmente disponíveis e
que barbeiros e administradores gerenciem a operação sem conflitos de agenda.

A regra central do sistema é:

> Um horário só pode ser reservado quando a barbearia e o profissional estiverem
> trabalhando, não existir bloqueio ou outro agendamento e a duração completa do
> serviço couber na agenda.

## Perfis de acesso

### Cliente

Pode:

- Consultar serviços, preços e profissionais.
- Consultar datas e horários disponíveis.
- Criar, consultar, cancelar e reagendar suas reservas.
- Atualizar seus próprios dados.
- Consultar seu histórico de atendimentos.

Não pode:

- Consultar reservas ou dados de outros clientes.
- Alterar preços, serviços ou jornadas de trabalho.
- Acessar as áreas do barbeiro ou da administração.

### Barbeiro

Pode:

- Consultar a própria agenda.
- Consultar os dados necessários dos clientes agendados.
- Confirmar, iniciar e concluir atendimentos.
- Marcar ausência do cliente.
- Bloquear horários da própria agenda.
- Consultar os serviços que está autorizado a executar.
- Alterar sua disponibilidade quando essa permissão for concedida.

Não pode:

- Consultar a agenda de outro barbeiro sem permissão.
- Gerenciar usuários, papéis ou configurações gerais.
- Acessar dados financeiros globais.
- Alterar preços sem autorização administrativa.

### Administrador

Pode:

- Consultar e gerenciar todas as agendas da barbearia.
- Criar, cancelar e reagendar reservas.
- Gerenciar clientes, barbeiros e serviços.
- Definir jornadas, intervalos, bloqueios e feriados.
- Consultar métricas e emitir relatórios.
- Configurar regras de cancelamento, tolerância e notificações.
- Atribuir serviços aos barbeiros.

### Proprietário

Possui os acessos do administrador e também pode:

- Gerenciar administradores.
- Gerenciar assinatura e cobrança da plataforma.
- Alterar os dados da empresa.
- Acessar relatórios financeiros.
- Configurar permissões sensíveis.
- Encerrar a conta da barbearia.

## Fluxo do cliente

1. Acessar a página pública.
2. Selecionar a opção de agendamento.
3. Escolher uma data.
4. Visualizar os barbeiros disponíveis para a data.
5. Escolher um barbeiro disponível.
6. Escolher um horário em intervalos de 30 minutos.
7. Escolher um serviço ativo.
8. Conferir barbeiro, data, horário, serviço, duração e preço.
9. Informar nome e WhatsApp.
10. Confirmar a reserva.
11. Receber o código e a confirmação.
12. Receber lembretes antes do atendimento.
13. Após o atendimento, consultar o registro no histórico.

Ações adicionais:

- Cancelar uma reserva dentro do prazo permitido.
- Reagendar para outro horário disponível.
- Consultar reservas futuras e passadas.

### Identificação do cliente

No primeiro agendamento, não é obrigatório criar uma senha. O cliente informa:

- Nome.
- WhatsApp.
- E-mail opcional.
- Aceite da política de privacidade.

O telefone deve ser normalizado antes do armazenamento:

```text
(11) 99999-9999 → 11999999999
```

Se o telefone já estiver cadastrado na mesma barbearia, a reserva deve ser
associada ao cliente existente, evitando duplicidade.

## Fluxo do barbeiro

1. Autenticar-se.
2. Consultar a agenda do dia.
3. Abrir os detalhes de um agendamento.
4. Consultar o serviço e os dados necessários do cliente.
5. Confirmar a chegada do cliente.
6. Marcar o atendimento como iniciado.
7. Marcar o atendimento como concluído.
8. Consultar o próximo horário.

Ações adicionais:

- Cancelar ou reagendar um atendimento, conforme sua permissão.
- Enviar um lembrete manual.
- Marcar o cliente como ausente.
- Bloquear datas ou intervalos da própria agenda.
- Consultar os serviços que executa.

## Fluxo do administrador

1. Autenticar-se.
2. Acessar o dashboard.
3. Consultar métricas e o movimento da agenda.
4. Gerenciar usuários e clientes.
5. Gerenciar barbeiros e suas jornadas.
6. Gerenciar serviços, preços e duração.
7. Consultar ou alterar agendamentos.
8. Configurar regras gerais.
9. Consultar e exportar relatórios.
10. Consultar registros de auditoria.

Ações adicionais:

- Configurar papéis e permissões.
- Criar bloqueios gerais.
- Configurar feriados e horários especiais.
- Definir regras de cancelamento e tolerância.
- Configurar notificações.

## Serviços

Cada serviço deve possuir:

- Nome e descrição.
- Preço atual.
- Duração.
- Tempo adicional de preparação, quando necessário.
- Status ativo ou inativo.
- Profissionais habilitados.
- Regra de pagamento antecipado, quando aplicável.

Regras:

1. Serviços inativos não aparecem em novos agendamentos.
2. Desativar um serviço não cancela reservas existentes.
3. A reserva registra o preço praticado no momento da confirmação.
4. Alterações futuras de preço não modificam reservas anteriores.
5. Somente barbeiros habilitados podem ser selecionados para o serviço.

Exemplo:

```text
Preço atual do serviço: R$ 60,00
Preço registrado em uma reserva anterior: R$ 55,00
Resultado: a reserva anterior continua valendo R$ 55,00
```

## Disponibilidade

A disponibilidade é calculada utilizando:

```text
Horário de funcionamento da barbearia
+ Jornada do barbeiro
- Intervalos
- Bloqueios
- Férias e feriados
- Agendamentos existentes
- Duração e preparação do serviço
= Horários disponíveis
```

Regras:

1. O serviço deve caber completamente dentro da jornada.
2. O barbeiro não pode possuir agendamentos sobrepostos.
3. Bloqueios tornam o período indisponível.
4. Agendamentos cancelados liberam o horário.
5. A disponibilidade deve ser validada novamente no momento da confirmação.
6. Se duas pessoas tentarem reservar simultaneamente, somente a primeira
   confirmação válida deve ser aceita.

Exemplo:

```text
Fim da jornada: 18:00
Duração do serviço: 45 minutos
Último início possível: 17:15
```

## Escolha do profissional

O cliente pode:

- Selecionar um profissional específico.
- Selecionar "qualquer profissional disponível".

Quando o cliente não escolher um profissional, o sistema deve selecionar alguém
habilitado e disponível. A distribuição pode priorizar o profissional com menos
agendamentos no dia.

O administrador pode trocar o profissional de uma reserva, desde que:

- O novo profissional execute o serviço.
- O novo profissional esteja disponível durante todo o período.
- A alteração seja registrada.
- O cliente e os profissionais envolvidos sejam notificados.

## Criação da reserva

Ao confirmar uma reserva, o sistema deve registrar:

- Barbearia ou unidade.
- Cliente.
- Profissional.
- Serviço.
- Data e horário inicial.
- Horário final.
- Preço acordado.
- Status.
- Origem da reserva.
- Observações.
- Data de criação.
- Usuário responsável pela operação.

Possíveis origens:

```text
SITE
ADMIN
BARBEIRO
WHATSAPP
```

A reserva somente é concluída depois que o servidor validar novamente a
disponibilidade. Essa validação deve acontecer em uma operação transacional para
evitar conflito de horários.

## Estados do agendamento

Fluxo principal:

```text
PENDENTE → CONFIRMADO → EM_ATENDIMENTO → CONCLUÍDO
```

Fluxos alternativos:

```text
PENDENTE → CANCELADO
CONFIRMADO → CANCELADO
CONFIRMADO → NAO_COMPARECEU
```

Significado dos estados:

| Estado | Descrição |
| --- | --- |
| `PENDENTE` | Aguarda confirmação ou pagamento. |
| `CONFIRMADO` | Horário reservado. |
| `EM_ATENDIMENTO` | Atendimento iniciado. |
| `CONCLUÍDO` | Serviço realizado. |
| `CANCELADO` | Reserva cancelada pelo cliente, equipe ou sistema. |
| `NAO_COMPARECEU` | Cliente não compareceu dentro da tolerância. |

Regras:

- Reservas canceladas liberam o horário.
- Reservas concluídas não podem ser canceladas.
- Reverter uma conclusão exige permissão administrativa.
- Toda mudança de estado deve registrar autor, data e hora.

## Cancelamento

Regra inicial recomendada:

- O cliente pode cancelar até duas horas antes.
- Depois do limite, somente barbeiro ou administrador pode cancelar.
- O sistema registra motivo, autor, data e hora.
- O horário é liberado após o cancelamento.
- Cliente e barbeiro são notificados.
- Se houver pagamento, aplica-se a política de reembolso.

Possíveis autores:

```text
CLIENTE
BARBEIRO
ADMINISTRADOR
SISTEMA
```

O limite de antecedência deve ser configurável pela barbearia.

## Reagendamento

O reagendamento deve seguir esta ordem:

1. Selecionar a nova data e o novo horário.
2. Validar a disponibilidade.
3. Reservar o novo período.
4. Liberar o período anterior.
5. Registrar a alteração no histórico.
6. Notificar cliente e barbeiro.

A operação deve ser atômica: se o novo horário não puder ser reservado, a
reserva anterior deve permanecer inalterada.

## Bloqueios

Um bloqueio pode representar:

- Almoço ou intervalo.
- Compromisso pessoal.
- Férias.
- Feriado.
- Manutenção.
- Evento interno.

Ele pode abranger:

- Parte de um dia.
- Um dia inteiro.
- Vários dias.
- Um período recorrente.

Regras:

- O barbeiro bloqueia somente a própria agenda.
- O administrador pode bloquear qualquer agenda ou toda a unidade.
- Não é permitido criar silenciosamente um bloqueio sobre reservas existentes.
- Em caso de conflito, as reservas devem ser canceladas ou reagendadas antes da
  confirmação do bloqueio.

## Atrasos e ausência

Regra inicial recomendada:

- Tolerância de 10 minutos.
- Depois da tolerância, o barbeiro pode marcar `NAO_COMPARECEU`.
- O barbeiro ainda pode decidir realizar o atendimento.
- O atraso não altera automaticamente os horários seguintes.
- A tolerância deve ser configurável.

## Notificações

Devem ser geradas nos seguintes eventos:

- Criação e confirmação da reserva.
- Lembrete antes do atendimento.
- Reagendamento.
- Cancelamento.
- Mudança de profissional.
- Solicitação de avaliação após a conclusão.

Configuração inicial sugerida:

```text
Confirmação: imediatamente
Primeiro lembrete: 24 horas antes
Segundo lembrete: 2 horas antes
```

O envio deve ser assíncrono. Falhas em e-mail, SMS ou WhatsApp não podem desfazer
uma reserva válida.

## Papéis e permissões

O sistema deve utilizar controle de acesso baseado em papéis (RBAC):

```text
CUSTOMER
BARBER
ADMIN
OWNER
```

As páginas exibidas no front-end devem acompanhar o papel do usuário, mas toda
permissão também deve ser validada no backend.

Exemplos:

```text
Cliente consulta somente suas reservas.
Barbeiro consulta somente sua agenda.
Administrador gerencia a operação da própria barbearia.
Proprietário gerencia configurações sensíveis e cobrança.
```

Ocultar um botão ou proteger uma rota no Angular melhora a experiência, mas não
substitui a autorização da API.

## Auditoria

Devem gerar histórico:

- Mudança de preço.
- Cancelamento e reagendamento.
- Mudança de profissional.
- Mudança de estado.
- Criação ou remoção de bloqueios.
- Alteração de jornada.
- Alteração de papéis e permissões.
- Desativação de usuários ou serviços.

Cada registro deve conter:

- Usuário responsável.
- Operação realizada.
- Valor anterior e novo valor.
- Data e hora.
- Identificação da barbearia.
- Endereço IP, quando aplicável.

## Exclusão e retenção

Para preservar o histórico:

- Serviços utilizados devem ser desativados, não excluídos.
- Barbeiros com atendimentos devem ser desativados, não excluídos.
- Clientes com reservas devem permanecer no histórico conforme a política de
  retenção e a legislação aplicável.
- Registros financeiros e de auditoria não devem desaparecer por exclusão lógica
  de um usuário.

## Escopo recomendado para o MVP

- Uma barbearia e uma unidade.
- Cliente agenda sem criar senha.
- Confirmação automática.
- Escolha de barbeiro ou "qualquer disponível".
- Cancelamento permitido até duas horas antes.
- Horários calculados em intervalos de 30 minutos.
- Barbeiro gerencia somente a própria agenda.
- Administrador gerencia toda a operação.
- Reservas passadas ficam disponíveis para consulta.
- Sem pagamento antecipado, comissões ou fluxo de caixa na primeira versão.

## Estado atual do front-end

Implementado na demonstração:

- Página inicial e catálogo de serviços.
- Escolha sequencial de data, barbeiro, horário e serviço.
- Exibição de barbeiros disponíveis e indisponíveis por data.
- Horários demonstrativos em intervalos de 30 minutos.
- Exibição de horários ocupados sem permitir sua seleção.
- Página de reservas locais com cancelamento e reagendamento.
- Coleta e validação de nome e WhatsApp.
- Máscara brasileira de telefone.
- Resumo e confirmação da reserva.
- Persistência local de reservas.
- Detecção local de conflito de horário.
- Agenda demonstrativa do barbeiro.
- Dashboard administrativo demonstrativo.
- Exportação de movimento semanal em CSV.

Ainda demonstrativo ou pendente:

- Autenticação e RBAC.
- Escolha de barbeiro.
- Histórico, cancelamento e reagendamento.
- Cálculo real de disponibilidade.
- Gestão de usuários, barbeiros e serviços.
- Bloqueios, férias e jornadas.
- Mudança de estado dos atendimentos.
- Relatórios com dados reais.
- Notificações externas.
- Backend e banco de dados.

## Execução local

Instale as dependências:

```bash
npm install
```

Inicie o servidor de desenvolvimento:

```bash
npm start
```

A aplicação ficará disponível em `http://localhost:4200`.

Para gerar o build de produção:

```bash
npm run build
```

Para executar os testes:

```bash
npm test -- --watch=false --browsers=ChromeHeadless
```
