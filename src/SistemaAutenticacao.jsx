import React, { useState } from "react";
import { User, Lock, Mail, ArrowLeft } from "lucide-react";

export default function SistemaAutenticacao() {
  const [telaAtual, setTelaAtual] = useState("login");

  if (telaAtual === "login") {
    return (
      <TelaLogin
        mudarParaRecuperar={() => setTelaAtual("recuperar")}
        mudarParaPerfil={() => setTelaAtual("perfil")}
      />
    );
  }

  if (telaAtual === "recuperar") {
    return <TelaRecuperarSenha mudarParaLogin={() => setTelaAtual("login")} />;
  }

  if (telaAtual === "perfil") {
    return <TelaPerfil mudarParaLogin={() => setTelaAtual("login")} />;
  }
}

function TelaLogin({ mudarParaRecuperar, mudarParaPerfil }) {
  const [nomeUsuario, setNomeUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [lembrarMe, setLembrarMe] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState("");

  const realizarLogin = async () => {
    setMensagemErro("");

    if (!nomeUsuario || !senha) {
      setMensagemErro("Por favor, preencha todos os campos");
      return;
    }

    setCarregando(true);

    try {
      const resposta = await fetch("http://localhost:3001/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          usuario: nomeUsuario,
          senha: senha,
          lembrar: lembrarMe,
        }),
      });

      const dados = await resposta.json();

      if (resposta.ok) {
        console.log("Login realizado com sucesso!", dados);
        mudarParaPerfil();
      } else {
        setMensagemErro(dados.mensagem || "Usuário ou senha incorretos");
      }
    } catch (erro) {
      console.error("Erro ao fazer login:", erro);
      setMensagemErro("Erro ao conectar com o servidor. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-4">
      {/* Logo FIIM */}
      <div className="absolute top-8 left-1/2 transform -translate-x-1/2">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-2 rounded-full bg-white flex items-center justify-center">
            <div className="text-purple-600 font-bold text-3xl">FIIM</div>
          </div>
        </div>
      </div>

      <div className="relative z-10 w-full max-w-sm mt-32">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-light text-white mb-8">Login</h1>
        </div>

        <div className="space-y-4">
          {mensagemErro && (
            <div className="bg-red-900 bg-opacity-50 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-sm">
              {mensagemErro}
            </div>
          )}

          <div className="relative">
            <input
              type="text"
              value={nomeUsuario}
              onChange={(evento) => setNomeUsuario(evento.target.value)}
              placeholder="Username"
              className="w-full bg-transparent border-2 border-purple-500 rounded-full px-5 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 transition-colors"
              disabled={carregando}
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <User className="h-5 w-5 text-purple-400" />
            </div>
          </div>

          <div className="relative">
            <input
              type="password"
              value={senha}
              onChange={(evento) => setSenha(evento.target.value)}
              placeholder="Password"
              className="w-full bg-transparent border-2 border-purple-500 rounded-full px-5 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 transition-colors"
              disabled={carregando}
              onKeyPress={(evento) => {
                if (evento.key === "Enter") {
                  realizarLogin();
                }
              }}
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <Lock className="h-5 w-5 text-purple-400" />
            </div>
          </div>

          <div className="flex items-center pl-2">
            <input
              id="lembrar"
              type="checkbox"
              checked={lembrarMe}
              onChange={(evento) => setLembrarMe(evento.target.checked)}
              className="h-4 w-4 rounded border-purple-500 bg-transparent"
              disabled={carregando}
            />
            <label htmlFor="lembrar" className="ml-2 text-sm text-gray-300">
              Remember me
            </label>
          </div>

          <button
            onClick={realizarLogin}
            disabled={carregando}
            className="w-full bg-gradient-to-r from-purple-600 via-purple-500 to-purple-600 text-white font-semibold py-3 rounded-full hover:opacity-90 transition-opacity mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {carregando ? "Entrando..." : "Login"}
          </button>

          <div className="flex justify-between items-center text-xs text-gray-400 pt-2">
            <button
              onClick={mudarParaRecuperar}
              className="hover:text-purple-400 transition-colors"
              disabled={carregando}
            >
              Forgot Password?
            </button>
            <button
              className="hover:text-purple-400 transition-colors"
              disabled={carregando}
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TelaRecuperarSenha({ mudarParaLogin }) {
  const [email, setEmail] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState("");
  const [mensagemSucesso, setMensagemSucesso] = useState("");
  const [emailEnviado, setEmailEnviado] = useState(false);

  const enviarEmailRecuperacao = async () => {
    setMensagemErro("");
    setMensagemSucesso("");

    if (!email) {
      setMensagemErro("Por favor, digite seu email");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setMensagemErro("Por favor, digite um email válido");
      return;
    }

    setCarregando(true);

    try {
      const resposta = await fetch(
        "http://localhost:3001/api/recuperar-senha",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email,
          }),
        }
      );

      const dados = await resposta.json();

      if (resposta.ok) {
        setMensagemSucesso(
          "Email enviado com sucesso! Verifique sua caixa de entrada."
        );
        setEmailEnviado(true);
        console.log("Email de recuperação enviado:", dados);
      } else {
        setMensagemErro(
          dados.mensagem || "Erro ao enviar email. Tente novamente."
        );
      }
    } catch (erro) {
      console.error("Erro ao enviar email:", erro);
      setMensagemErro("Erro ao conectar com o servidor. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-4">
      {/* Logo FIIM */}
      <div className="absolute top-8 left-1/2 transform -translate-x-1/2">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-2 rounded-full bg-white flex items-center justify-center">
            <div className="text-purple-600 font-bold text-3xl">FIIM</div>
          </div>
        </div>
      </div>

      <div className="relative z-10 w-full max-w-sm mt-32">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-light text-white mb-2">
            Recuperar Senha
          </h1>
          <p className="text-gray-400 text-sm">
            Digite seu email para receber instruções de recuperação
          </p>
        </div>

        <div className="space-y-4">
          {mensagemErro && (
            <div className="bg-red-900 bg-opacity-50 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-sm">
              {mensagemErro}
            </div>
          )}

          {mensagemSucesso && (
            <div className="bg-green-900 bg-opacity-50 border border-green-500 text-green-200 px-4 py-3 rounded-lg text-sm">
              {mensagemSucesso}
            </div>
          )}

          <div className="relative">
            <input
              type="email"
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
              placeholder="seu@email.com"
              className="w-full bg-transparent border-2 border-purple-500 rounded-full px-5 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 transition-colors"
              disabled={carregando || emailEnviado}
              onKeyPress={(evento) => {
                if (evento.key === "Enter" && !emailEnviado) {
                  enviarEmailRecuperacao();
                }
              }}
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <Mail className="h-5 w-5 text-purple-400" />
            </div>
          </div>

          {!emailEnviado ? (
            <button
              onClick={enviarEmailRecuperacao}
              disabled={carregando}
              className="w-full bg-gradient-to-r from-purple-600 via-purple-500 to-purple-600 text-white font-semibold py-3 rounded-full hover:opacity-90 transition-opacity mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {carregando ? "Enviando..." : "Enviar Email"}
            </button>
          ) : (
            <button
              onClick={enviarEmailRecuperacao}
              disabled={carregando}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-3 rounded-full hover:opacity-90 transition-opacity mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {carregando ? "Enviando..." : "Reenviar Email"}
            </button>
          )}

          <button
            onClick={mudarParaLogin}
            disabled={carregando}
            className="w-full flex items-center justify-center gap-2 text-gray-400 hover:text-purple-400 transition-colors py-3"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para Login
          </button>
        </div>

        {emailEnviado && (
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              Não recebeu o email? Verifique sua pasta de spam ou tente
              reenviar.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function TelaPerfil({ mudarParaLogin }) {
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [fotoPerfil, setFotoPerfil] = useState(null);
  const [previewFoto, setPreviewFoto] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState("");
  const [mensagemSucesso, setMensagemSucesso] = useState("");

  const formatarTelefone = (valor) => {
    const numeros = valor.replace(/\D/g, "");
    if (numeros.length <= 11) {
      return numeros
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{5})(\d)/, "$1-$2");
    }
    return telefone;
  };

  const formatarCpfCnpj = (valor) => {
    const numeros = valor.replace(/\D/g, "");

    if (numeros.length <= 11) {
      return numeros
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})/, "$1-$2");
    } else {
      return numeros
        .replace(/(\d{2})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1/$2")
        .replace(/(\d{4})(\d{1,2})/, "$1-$2")
        .slice(0, 18);
    }
  };

  const handleUploadFoto = (evento) => {
    const arquivo = evento.target.files[0];

    if (arquivo) {
      if (arquivo.size > 5 * 1024 * 1024) {
        setMensagemErro("Imagem muito grande. Máximo 5MB.");
        return;
      }

      if (!arquivo.type.startsWith("image/")) {
        setMensagemErro("Por favor, selecione uma imagem.");
        return;
      }

      setFotoPerfil(arquivo);

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewFoto(reader.result);
      };
      reader.readAsDataURL(arquivo);
      setMensagemErro("");
    }
  };

  const salvarPerfil = async () => {
    setMensagemErro("");
    setMensagemSucesso("");

    if (!nomeCompleto || !email) {
      setMensagemErro("Nome completo e email são obrigatórios");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setMensagemErro("Por favor, digite um email válido");
      return;
    }

    if (cpfCnpj) {
      const numerosCpfCnpj = cpfCnpj.replace(/\D/g, "");
      if (numerosCpfCnpj.length !== 11 && numerosCpfCnpj.length !== 14) {
        setMensagemErro("CPF deve ter 11 dígitos ou CNPJ 14 dígitos");
        return;
      }
    }

    setCarregando(true);

    try {
      const formData = new FormData();
      formData.append("nomeCompleto", nomeCompleto);
      formData.append("email", email);
      formData.append("telefone", telefone);
      formData.append("dataNascimento", dataNascimento);
      formData.append("cpfCnpj", cpfCnpj.replace(/\D/g, ""));

      if (fotoPerfil) {
        formData.append("fotoPerfil", fotoPerfil);
      }

      const resposta = await fetch(
        "http://localhost:3001/api/perfil/atualizar",
        {
          method: "POST",
          body: formData,
        }
      );

      const dados = await resposta.json();

      if (resposta.ok) {
        setMensagemSucesso("Perfil atualizado com sucesso!");
        console.log("Perfil atualizado:", dados);
      } else {
        setMensagemErro(dados.mensagem || "Erro ao atualizar perfil");
      }
    } catch (erro) {
      console.error("Erro ao atualizar perfil:", erro);
      setMensagemErro("Erro ao conectar com o servidor. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-4">
      {/* Logo FIIM */}
      <div className="absolute top-8 left-1/2 transform -translate-x-1/2">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-2 rounded-full bg-white flex items-center justify-center">
            <div className="text-purple-600 font-bold text-3xl">FIIM</div>
          </div>
        </div>
      </div>

      <div className="relative z-10 w-full max-w-2xl mt-32">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-light text-white mb-2">Editar Perfil</h1>
          <p className="text-gray-400 text-sm">
            Atualize suas informações pessoais
          </p>
        </div>

        <div className="space-y-6">
          {mensagemErro && (
            <div className="bg-red-900 bg-opacity-50 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-sm">
              {mensagemErro}
            </div>
          )}

          {mensagemSucesso && (
            <div className="bg-green-900 bg-opacity-50 border border-green-500 text-green-200 px-4 py-3 rounded-lg text-sm">
              {mensagemSucesso}
            </div>
          )}

          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              {previewFoto ? (
                <img
                  src={previewFoto}
                  alt="Preview"
                  className="w-32 h-32 rounded-full object-cover border-4 border-purple-500"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gray-800 border-4 border-purple-500 flex items-center justify-center">
                  <User className="h-16 w-16 text-purple-400" />
                </div>
              )}

              <label
                htmlFor="upload-foto"
                className="absolute bottom-0 right-0 bg-gradient-to-r from-purple-600 to-purple-500 rounded-full p-2 cursor-pointer hover:opacity-90 transition-opacity"
              >
                <svg
                  className="h-5 w-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </label>

              <input
                id="upload-foto"
                type="file"
                accept="image/*"
                onChange={handleUploadFoto}
                className="hidden"
                disabled={carregando}
              />
            </div>
            <p className="text-xs text-gray-500">
              Clique no ícone para alterar a foto
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm text-gray-300 mb-2">
                Nome Completo *
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={nomeCompleto}
                  onChange={(evento) => setNomeCompleto(evento.target.value)}
                  placeholder="João Silva Santos"
                  className="w-full bg-transparent border-2 border-purple-500 rounded-full px-5 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 transition-colors pl-12"
                  disabled={carregando}
                />
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <User className="h-5 w-5 text-purple-400" />
                </div>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-gray-300 mb-2">
                E-mail *
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(evento) => setEmail(evento.target.value)}
                  placeholder="seu@email.com"
                  className="w-full bg-transparent border-2 border-purple-500 rounded-full px-5 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 transition-colors pl-12"
                  disabled={carregando}
                />
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <Mail className="h-5 w-5 text-purple-400" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Telefone
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={telefone}
                  onChange={(evento) =>
                    setTelefone(formatarTelefone(evento.target.value))
                  }
                  placeholder="(00) 00000-0000"
                  className="w-full bg-transparent border-2 border-purple-500 rounded-full px-5 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 transition-colors pl-12"
                  disabled={carregando}
                  maxLength={15}
                />
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <svg
                    className="h-5 w-5 text-purple-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Data de Nascimento
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={dataNascimento}
                  onChange={(evento) => setDataNascimento(evento.target.value)}
                  className="w-full bg-transparent border-2 border-purple-500 rounded-full px-5 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 transition-colors pl-12"
                  disabled={carregando}
                />
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <svg
                    className="h-5 w-5 text-purple-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-gray-300 mb-2">
                CPF ou CNPJ
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={cpfCnpj}
                  onChange={(evento) =>
                    setCpfCnpj(formatarCpfCnpj(evento.target.value))
                  }
                  placeholder="000.000.000-00 ou 00.000.000/0000-00"
                  className="w-full bg-transparent border-2 border-purple-500 rounded-full px-5 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 transition-colors pl-12"
                  disabled={carregando}
                  maxLength={18}
                />
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <svg
                    className="h-5 w-5 text-purple-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              onClick={salvarPerfil}
              disabled={carregando}
              className="flex-1 bg-gradient-to-r from-purple-600 via-purple-500 to-purple-600 text-white font-semibold py-3 rounded-full hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                />
              </svg>
              {carregando ? "Salvando..." : "Salvar Alterações"}
            </button>

            <button
              onClick={mudarParaLogin}
              disabled={carregando}
              className="flex-1 sm:flex-none sm:px-8 border-2 border-purple-500 text-purple-400 font-semibold py-3 rounded-full hover:border-purple-400 hover:text-purple-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <ArrowLeft className="h-5 w-5" />
              Voltar
            </button>
          </div>

          <p className="text-center text-xs text-gray-500 pt-2">
            * Campos obrigatórios
          </p>
        </div>
      </div>
    </div>
  );
}
