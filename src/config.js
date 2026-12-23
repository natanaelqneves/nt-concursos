// Valores gravados na montagem do site, a partir de config.json.
/* global __TESTE__, __CONFIG__ */
export const TESTE = __TESTE__;
export const { conta: CONTA, email_contato: EMAIL, adsense_id: ADSENSE, adsense_bloco: BLOCO, spotify: SPOTIFY } = __CONFIG__;
export const arquivo = caminho => (TESTE ? '' : '/') + caminho;
