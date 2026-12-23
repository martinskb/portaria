[English](LGPD.md) | **Português**

# Regras de proteção de dados (LGPD)

Estas regras valem para o app de encomendas da portaria. Não são parecer jurídico: o condomínio (controlador dos dados) deve validá-las com quem cuida da LGPD dele.

## Que dados o app guarda
- Nome do morador destinatário e apartamento.
- Foto da encomenda (a etiqueta pode mostrar nome, endereço, telefone ou CPF).
- Nome de quem retirou e o apartamento dele.
- Nome e usuário dos porteiros e do admin, com data e hora de cada registro e baixa.
- Foto de perfil de porteiros e admin, se enviada (bucket privado `avatares`).

## Regras
1. **Só o necessário.** Não pedir CPF, telefone, e-mail nem documento de ninguém. Se precisar de mais algum dado, a regra é revista antes.
2. **Finalidade única.** Os dados servem só para controlar a entrega de encomendas. Não usar para marketing, vigilância de rotina nem repasse a terceiros.
3. **Prazo de guarda.** Encomendas retiradas são apagadas, com a foto, 30 dias depois da retirada (automático). Encomendas pendentes ficam até alguém retirar; o admin deve apagar as que forem recusadas ou abandonadas (decisão do condomínio: definir prazo máximo, sugestão 90 dias).
4. **Acesso mínimo.** Cada pessoa tem conta própria, sem conta compartilhada. Porteiros só registram e dão baixa. Só o admin apaga, exporta planilha e cria contas. Ao sair um porteiro, o admin troca ou remove a conta no mesmo dia.
5. **Fotos privadas.** O bucket não é público; a foto só abre com link assinado que expira em 1 hora. Nunca colar link de foto em grupo de mensagem.
6. **Planilha é dado pessoal.** O arquivo baixado pelo admin guarda nomes e apartamentos. Guardar em local protegido, não enviar por mensagem comum e apagar quando não for mais necessário.
7. **Direitos do titular.** O morador pode pedir confirmação, cópia, correção ou exclusão dos seus dados. O admin atende apagando a encomenda no app e, se houver planilha, apagando a linha dela. Responder em até 15 dias.
8. **Incidente.** Se uma chave vazar ou alguém não autorizado acessar dados: trocar a senha do banco e as chaves no Supabase, registrar o que houve, e o condomínio avalia o aviso à ANPD e aos moradores.
9. **Transparência.** Deixar um aviso na portaria dizendo que as encomendas são registradas com foto, para que serve e por quanto tempo se guarda.
10. **Nada de dados reais no repositório.** O repositório é público. Nunca versionar `.env*`, senhas, chaves, planilhas exportadas, fotos nem dados de moradores. Dados de teste são sempre inventados.

## Onde isso aparece no código
- Limpeza dos 30 dias: `supabase/limpeza.sql`.
- Acesso por papel e por condomínio: `supabase/schema.sql` (RLS).
- Fotos privadas, só JPEG até 3 MB: `supabase/schema.sql`.
- Cabeçalhos de segurança: `public/_headers`.
