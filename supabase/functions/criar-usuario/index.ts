// Edge Function: o admin cria a conta de um porteiro. Só ela usa a chave service_role (que nunca vai ao app).
// Publicar com "Verify JWT" DESLIGADO: a função confere sozinha quem chamou e se é admin.
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }
const resp = (status: number, corpo: object) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const url = Deno.env.get('SUPABASE_URL')!
  const quem = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } })
  const { data: { user } } = await quem.auth.getUser()
  if (!user) return resp(401, { erro: 'Sessão inválida' })

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data: eu } = await admin.from('perfis').select('condominio_id, papel').eq('id', user.id).maybeSingle()
  if (eu?.papel !== 'admin') return resp(403, { erro: 'Só o admin pode criar usuários' })

  const { email, nome, senha, acao, id } = await req.json().catch(() => ({}))
  if (acao) {
    // Só porteiros do mesmo condomínio; nunca a si mesmo nem outro admin.
    const { data: alvo } = await admin.from('perfis').select('id, papel, ativo').eq('id', id ?? '').eq('condominio_id', eu.condominio_id).maybeSingle()
    if (!alvo || alvo.papel !== 'porteiro') return resp(400, { erro: 'Só dá para gerenciar porteiros' })
    if (acao === 'desativar') {
      // Banir impede novo login e renovação de sessão.
      const { error: e3 } = await admin.auth.admin.updateUserById(alvo.id, { ban_duration: '876000h' })
      if (e3) return resp(400, { erro: e3.message })
      await admin.from('perfis').update({ ativo: false, desativado_em: new Date().toISOString() }).eq('id', alvo.id)
    } else if (acao === 'reativar') {
      const { error: e3 } = await admin.auth.admin.updateUserById(alvo.id, { ban_duration: 'none' })
      if (e3) return resp(400, { erro: e3.message })
      await admin.from('perfis').update({ ativo: true, desativado_em: null }).eq('id', alvo.id)
    } else if (acao === 'apagar') {
      if (alvo.ativo) return resp(400, { erro: 'Desative antes de apagar' })
      const { error: e3 } = await admin.auth.admin.deleteUser(alvo.id)
      if (e3) return resp(400, { erro: e3.message })
      await admin.storage.from('avatares').remove([`${alvo.id}.jpg`]) // LGPD: some junto com a conta
    } else if (acao === 'editar') {
      const nomeNovo = (nome ?? '').trim()
      if (nomeNovo && nomeNovo.length > 80) return resp(400, { erro: 'Nome muito longo (máximo 80)' })
      if (senha && senha.length < 6) return resp(400, { erro: 'A senha precisa de 6+ caracteres' })
      if (senha) {
        const { error: e3 } = await admin.auth.admin.updateUserById(alvo.id, { password: senha })
        if (e3) return resp(400, { erro: e3.message })
      }
      if (nomeNovo) {
        const { error: e4 } = await admin.from('perfis').update({ nome: nomeNovo }).eq('id', alvo.id)
        if (e4) return resp(400, { erro: e4.message })
      }
    } else return resp(400, { erro: 'Ação inválida' })
    return resp(200, { ok: true })
  }
  if (!/^[a-z0-9._-]{2,30}@[a-z0-9.-]+$/.test(email ?? '') || !nome?.trim() || (senha ?? '').length < 6)
    return resp(400, { erro: 'Dados inválidos: usuário, nome e senha de 6+ caracteres' })

  const { data, error } = await admin.auth.admin.createUser({ email, password: senha, email_confirm: true })
  if (error) return resp(400, { erro: error.message.includes('already') ? 'Esse usuário já existe' : error.message })

  const { error: e2 } = await admin.from('perfis').insert({ id: data.user.id, condominio_id: eu.condominio_id, nome: nome.trim(), papel: 'porteiro' })
  if (e2) {
    await admin.auth.admin.deleteUser(data.user.id) // não deixa conta sem perfil
    return resp(400, { erro: e2.message })
  }
  return resp(200, { ok: true })
})
