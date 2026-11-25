import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, IconButton, InputAdornment, TextField } from '@mui/material';
import { Eye, EyeOff, Check } from 'lucide-react';
import Brand from '../components/Brand';
import PrinterIllustration from '../components/PrinterIllustration';
import { api, errorMessage } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage({ register = false }) {
  const { user, login, expired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const notify = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (user) return <Navigate to="/" replace />;
  const field = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post(register ? '/auth/register' : '/auth/login', form);
      login(data);
      notify(register ? 'Sua loja está pronta. Boas impressões!' : 'Bem-vindo de volta!');
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="auth-page">
      <section className="auth-story">
        <Brand />
        <div className="auth-story-content">
          <span className="auth-kicker">IDEIAS GANHAM FORMA.</span>
          <h1>
            Uma boa impressão
            <br />
            começa com
            <br />
            <em>organização.</em>
          </h1>
          <p>Encomendas, clientes e cada etapa da sua produção no mesmo lugar.</p>
          <PrinterIllustration />
          <div className="auth-benefits">
            <span>
              <Check size={16} />
              Do orçamento à entrega
            </span>
            <span>
              <Check size={16} />
              Cada detalhe sob controle
            </span>
          </div>
        </div>
        <span className="auth-story-footer">FEITO PARA QUEM CRIA, CAMADA POR CAMADA.</span>
      </section>
      <section className="auth-form-section">
        <div className="auth-mobile-brand">
          <Brand />
        </div>
        <div className="auth-form-wrap">
          <span className="eyebrow">SUA PRÓXIMA CAMADA</span>
          <h2>{register ? 'Vamos organizar sua loja?' : 'Sua oficina te espera.'}</h2>
          <p>
            {register
              ? 'Crie sua conta e acompanhe suas primeiras encomendas.'
              : 'Entre para acompanhar o que está ganhando forma.'}
          </p>
          <form onSubmit={submit} className="auth-form">
            {error && <Alert severity="error">{error}</Alert>}
            {expired && !error && (
              <Alert severity="info">Sua sessão expirou. Entre novamente para continuar.</Alert>
            )}
            {register && (
              <TextField
                label="Seu nome"
                required
                fullWidth
                autoComplete="name"
                {...field('name')}
                slotProps={{ htmlInput: { minLength: 2, maxLength: 120 } }}
              />
            )}
            <TextField
              label="E-mail"
              type="email"
              required
              fullWidth
              autoComplete="email"
              {...field('email')}
              slotProps={{ htmlInput: { maxLength: 180 } }}
            />
            <TextField
              label="Senha"
              required
              fullWidth
              type={visible ? 'text' : 'password'}
              autoComplete={register ? 'new-password' : 'current-password'}
              {...field('password')}
              helperText={register ? 'Use pelo menos 8 caracteres.' : undefined}
              slotProps={{
                htmlInput: { minLength: register ? 8 : 1, maxLength: 72 },
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
                        onClick={() => setVisible(!visible)}
                        edge="end"
                      >
                        {visible ? <EyeOff size={19} /> : <Eye size={19} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Button type="submit" variant="contained" fullWidth disabled={busy} size="large">
              {busy ? 'Aguarde…' : register ? 'Criar minha conta' : 'Entrar na minha loja'}
            </Button>
          </form>
          <p className="auth-switch">
            {register ? 'Já tem uma conta?' : 'Começando por aqui?'}{' '}
            <Link to={register ? '/login' : '/cadastro'}>
              {register ? 'Entrar' : 'Criar uma conta'}
            </Link>
          </p>
        </div>
        <small className="auth-bottom-note">Camada 3D · Da ideia à entrega.</small>
      </section>
    </div>
  );
}
