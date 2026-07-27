const bcrypt = require("bcrypt");

async function gerarHash() {
  const senha = "NovaSenha123";
  const hash = await bcrypt.hash(senha, 10);
  console.log(hash);
}

gerarHash();