import { ArrowLeft, Lock, Mail, User } from "lucide-react";
import { useState } from "react";

export default function SistemaAutenticacao() {
  const [telaAtual, setTelaAtual] = useState("login");

  if (telaAtual === "login") {
    return <TelaLogin mudarParaRecuperar={() => setTelaAtual("recuperar")} />;
  }

  if (telaAtual === "recuperar") {
    return <TelaRecuperarSenha mudarParaLogin={() => setTelaAtual("login")} />;
  }
}

function TelaLogin({ mudarParaRecuperar }) {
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
        alert("Login realizado com sucesso!");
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
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="relative z-10 w-full max-w-sm">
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
              className="w-full bg-transparent border-2 border-gray-600 rounded-full px-5 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-gray-400 transition-colors"
              disabled={carregando}
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <User className="h-5 w-5 text-gray-400" />
            </div>
          </div>

          <div className="relative">
            <input
              type="password"
              value={senha}
              onChange={(evento) => setSenha(evento.target.value)}
              placeholder="Password"
              className="w-full bg-transparent border-2 border-gray-600 rounded-full px-5 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-gray-400 transition-colors"
              disabled={carregando}
              onKeyPress={(evento) => {
                if (evento.key === "Enter") {
                  realizarLogin();
                }
              }}
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <Lock className="h-5 w-5 text-gray-400" />
            </div>
          </div>

          <div className="flex items-center pl-2">
            <input
              id="lembrar"
              type="checkbox"
              checked={lembrarMe}
              onChange={(evento) => setLembrarMe(evento.target.checked)}
              className="h-4 w-4 rounded border-gray-600 bg-transparent"
              disabled={carregando}
            />
            <label htmlFor="lembrar" className="ml-2 text-sm text-gray-400">
              Remember me
            </label>
          </div>

          <button
            onClick={realizarLogin}
            disabled={carregando}
            className="w-full bg-gradient-to-r from-pink-500 via-orange-400 to-yellow-400 text-white font-semibold py-3 rounded-full hover:opacity-90 transition-opacity mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {carregando ? "Entrando..." : "Login"}
          </button>

          <div className="flex justify-between items-center text-xs text-gray-500 pt-2">
            <button
              onClick={mudarParaRecuperar}
              className="hover:text-gray-300 transition-colors"
              disabled={carregando}
            >
              Forgot Password?
            </button>
            <button
              className="hover:text-gray-300 transition-colors"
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
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="relative z-10 w-full max-w-sm">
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
              className="w-full bg-transparent border-2 border-gray-600 rounded-full px-5 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-gray-400 transition-colors"
              disabled={carregando || emailEnviado}
              onKeyPress={(evento) => {
                if (evento.key === "Enter" && !emailEnviado) {
                  enviarEmailRecuperacao();
                }
              }}
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <Mail className="h-5 w-5 text-gray-400" />
            </div>
          </div>

          {!emailEnviado ? (
            <button
              onClick={enviarEmailRecuperacao}
              disabled={carregando}
              className="w-full bg-gradient-to-r from-pink-500 via-orange-400 to-yellow-400 text-white font-semibold py-3 rounded-full hover:opacity-90 transition-opacity mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {carregando ? "Enviando..." : "Enviar Email"}
            </button>
          ) : (
            <button
              onClick={enviarEmailRecuperacao}
              disabled={carregando}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold py-3 rounded-full hover:opacity-90 transition-opacity mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {carregando ? "Enviando..." : "Reenviar Email"}
            </button>
          )}

          <button
            onClick={mudarParaLogin}
            disabled={carregando}
            className="w-full flex items-center justify-center gap-2 text-gray-400 hover:text-white transition-colors py-3"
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
