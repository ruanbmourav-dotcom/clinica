import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  Clock3,
  Heart,
  HeartHandshake,
  Mail,
  Instagram,
  MapPin,
  Menu,
  PawPrint,
  Phone,
  ShieldCheck,
  Stethoscope,
  Syringe,
  X,
} from 'lucide-react';
import { animaisExemplo } from './data';
import type { Animal, Page, Species } from './types';

const nav: { id: Page; label: string }[] = [
  { id: 'inicio', label: 'Início' },
  { id: 'servicos', label: 'Serviços' },
  { id: 'adocao', label: 'Adoção' },
  { id: 'cruza', label: 'Cruza responsável' },
  { id: 'contato', label: 'Contato' },
];

const useApi = import.meta.env.VITE_USE_API === 'true';

function App() {
  const [page, setPage] = useState<Page>('inicio');
  const [menuOpen, setMenuOpen] = useState(false);
  const [animals, setAnimals] = useState<Animal[]>(animaisExemplo);
  const [filter, setFilter] = useState<'Todos' | Species>('Todos');
  const [selected, setSelected] = useState<Animal | null>(null);
  const [modal, setModal] = useState<'agendamento' | 'interesse' | null>(null);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!useApi) return;
    fetch('/api/animals')
      .then((response) => {
        if (!response.ok) throw new Error('API indisponível');
        return response.json();
      })
      .then((data: Animal[]) => setAnimals(data))
      .catch(() =>
        setFeedback(
          'Não foi possível carregar os animais do banco. Exibindo os exemplos.',
        ),
      );
  }, []);

  function navigate(next: Page) {
    setPage(next);
    setMenuOpen(false);
    setFilter('Todos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openInterest(animal: Animal) {
    setSelected(animal);
    setModal('interesse');
  }
  function closeModal() {
    setModal(null);
    setSelected(null);
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const payload = { ...values, tipo: modal, animalId: selected?.id ?? null };
    if (useApi) {
      try {
        const response = await fetch('/api/requests', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error('Falha ao enviar');
      } catch {
        setFeedback('Não foi possível enviar. Confira a API e tente novamente.');
        closeModal();
        return;
      }
    } else {
      const saved = JSON.parse(
        localStorage.getItem('aumigo-solicitacoes') ?? '[]',
      ) as object[];
      localStorage.setItem(
        'aumigo-solicitacoes',
        JSON.stringify([...saved, { ...payload, criadoEm: new Date().toISOString() }]),
      );
    }
    setFeedback(
      useApi
        ? 'Solicitação enviada! Entraremos em contato.'
        : 'Solicitação salva neste navegador para demonstração.',
    );
    closeModal();
  }

  const pageAnimals = animals.filter(
    (animal) =>
      animal.finalidade === (page === 'cruza' ? 'cruza' : 'adocao') &&
      (filter === 'Todos' || animal.especie === filter),
  );

  return (
    <div className="site-shell">
      <div className="topbar">
        <span>
          <Phone size={13} /> (11) 4002-8922
        </span>
        <span>
          <Clock3 size={13} /> Seg a sáb, 8h às 18h
        </span>
      </div>
      <header className="header">
        <button
          className="brand"
          onClick={() => navigate('inicio')}
          aria-label="AuMigo, voltar ao início"
        >
          <span className="brand-icon">
            <PawPrint size={23} fill="currentColor" />
          </span>
          <span>
            Au<span>Migo</span>
            <small>CLÍNICA VETERINÁRIA</small>
          </span>
        </button>
        <nav className={menuOpen ? 'nav open' : 'nav'} aria-label="Menu principal">
          {nav.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={page === item.id ? 'active' : ''}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <button className="header-cta" onClick={() => setModal('agendamento')}>
          Agendar consulta <ArrowRight size={16} />
        </button>
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <main>
        {page === 'inicio' && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <span className="eyebrow">
                  <span className="eyebrow-dot" /> CUIDADO QUE ACOLHE
                </span>
                <h1>
                  Mais carinho para quem faz sua vida <em>mais feliz.</em>
                </h1>
                <p>
                  Saúde, bem-estar e novas histórias para o seu melhor amigo. Aqui, cada
                  patinha é parte da família.
                </p>
                <div className="hero-actions">
                  <button
                    className="btn btn-primary"
                    onClick={() => setModal('agendamento')}
                  >
                    Agendar consulta <ArrowRight size={18} />
                  </button>
                  <button 
                    className="btn btn-light" 
                    onClick={() => navigate('adocao')}>
                    Conhecer para adoção
                  </button>
                </div>
                <div className="hero-trust">
                  <div className="avatar-stack">
                    <span>🐶</span>
                    <span>🐱</span>
                    <span>🐾</span>
                  </div>
                  <p>
                    <strong>+2.000 pets</strong>
                    <br />
                    cuidados com amor
                  </p>
                </div>
              </div>
              <div
                className="hero-image"
                role="img"
                aria-label="Cachorro e gato em uma clínica veterinária"
              >
                <div className="hero-badge">
                  <Heart size={18} fill="currentColor" />
                  <span>
                    Cuidado de verdade
                    <br />
                    <strong>em cada detalhe</strong>
                  </span>
                </div>
              </div>
            </section>
            <div className="mini-features">
              <div>
                <span>
                  <Stethoscope />
                </span>
                <div>
                  <strong>Equipe especializada</strong>
                  <small>Profissionais que amam pets</small>
                </div>
              </div>
              <div>
                <span>
                  <ShieldCheck />
                </span>
                <div>
                  <strong>Cuidado completo</strong>
                  <small>Prevenção em cada fase da vida</small>
                </div>
              </div>
              <div>
                <span>
                  <HeartHandshake />
                </span>
                <div>
                  <strong>Amor que transforma</strong>
                  <small>Adoção com responsabilidade</small>
                </div>
              </div>
            </div>
            <section className="section intro">
              <div className="section-heading">
                <span className="eyebrow">O QUE FAZEMOS</span>
                <h2>
                  Um espaço para cuidar de <em>todos os momentos.</em>
                </h2>
                <p>
                  Da primeira consulta ao encontro com um novo amigo, estamos por perto em
                  cada etapa.
                </p>
              </div>
              <div className="service-grid">
                <Service
                  icon={<Stethoscope />}
                  title="Consultas veterinárias"
                  description="Acompanhamento acolhedor e individual para cães e gatos."
                  onClick={() => navigate('servicos')}
                  tone="mint"
                />
                <Service
                  icon={<Syringe />}
                  title="Vacinação e prevenção"
                  description="Proteção, orientação e cuidado para uma vida saudável."
                  onClick={() => navigate('servicos')}
                  tone="peach"
                />
                <Service
                  icon={<Heart />}
                  title="Adoção responsável"
                  description="Conectamos animais especiais a famílias cheias de amor."
                  onClick={() => navigate('adocao')}
                  tone="lavender"
                />
              </div>
            </section>
            <section className="adoption-teaser">
              <div className="teaser-photo">
                <img
                  src="/images/adoption-pets.png"
                  alt="Cachorro e gato juntos em um sofá"
                  loading="lazy"
                />
              </div>
              <div>
                <span className="eyebrow">UMA NOVA HISTÓRIA COMEÇA AQUI</span>
                <h2>
                  Um lar muda tudo.
                  <br />
                  <em>Inclusive a sua vida.</em>
                </h2>
                <p>
                  Conheça os animais que esperam por uma família. A adoção é acompanhada
                  com carinho e orientação da nossa equipe.
                </p>
                <button className="btn btn-primary" onClick={() => navigate('adocao')}>
                  Ver animais para adoção <ArrowRight size={18} />
                </button>
              </div>
            </section>
            <section className="section values">
              <div className="section-heading">
                <span className="eyebrow">NOSSO JEITO DE CUIDAR</span>
                <h2>Bem-estar em primeiro lugar.</h2>
              </div>
              <div className="value-grid">
                <div>
                  <span>01</span>
                  <h3>Escuta e acolhimento</h3>
                  <p>
                    Entendemos cada pet e cada família antes de propor qualquer cuidado.
                  </p>
                </div>
                <div>
                  <span>02</span>
                  <h3>Orientação clara</h3>
                  <p>
                    Explicamos cada etapa para que você participe das decisões com
                    segurança.
                  </p>
                </div>
                <div>
                  <span>03</span>
                  <h3>Responsabilidade</h3>
                  <p>
                    Saúde e bem-estar orientam consultas, adoções e encontros para cruza.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}

        {page === 'servicos' && (
          <>
            <PageHero
              eyebrow="NOSSOS SERVIÇOS"
              title="Cuidado completo para cada fase da vida."
              text="Atendimento com atenção, ciência e carinho para o seu companheiro."
              emoji="🩺"
            />
            <section className="section">
              <div className="detail-grid">
                <Detail
                  number="01"
                  icon={<Stethoscope />}
                  title="Consultas clínicas"
                  text="Avaliação geral, orientação preventiva e acompanhamento personalizado para cães e gatos."
                />
                <Detail
                  number="02"
                  icon={<Syringe />}
                  title="Vacinação"
                  text="Planejamento vacinal de acordo com idade, histórico e recomendação veterinária."
                />
                <Detail
                  number="03"
                  icon={<ShieldCheck />}
                  title="Prevenção"
                  text="Orientações sobre alimentação, higiene, controle de parasitas e qualidade de vida."
                />
                <Detail
                  number="04"
                  icon={<Heart />}
                  title="Acompanhamento"
                  text="Cuidado contínuo para filhotes, adultos e idosos, com atenção às necessidades de cada fase."
                />
              </div>
              <div className="soft-cta">
                <div>
                  <span className="eyebrow">PRECISA DE AJUDA?</span>
                  <h2>Vamos cuidar do seu pet juntos.</h2>
                  <p>Conte o que você precisa e nossa equipe entrará em contato.</p>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => setModal('agendamento')}
                >
                  Agendar consulta <ArrowRight size={18} />
                </button>
              </div>
            </section>
          </>
        )}

        {(page === 'adocao' || page === 'cruza') && (
          <>
            <PageHero
              eyebrow={page === 'adocao' ? 'ADOTE UM AMIGO' : 'ENCONTROS RESPONSÁVEIS'}
              title={
                page === 'adocao'
                  ? 'Seu novo melhor amigo pode estar aqui.'
                  : 'Cruza com cuidado começa pela saúde.'
              }
              text={
                page === 'adocao'
                  ? 'Conheça nossos companheiros e dê início a uma história cheia de amor.'
                  : 'Aproximamos tutores com orientação veterinária e compromisso com o bem-estar animal.'
              }
              emoji={page === 'adocao' ? '🐾' : '💚'}
            />
            <section className="section listing">
              <div className="listing-head">
                <div>
                  <span className="eyebrow">
                    {page === 'adocao' ? 'À ESPERA DE UM LAR' : 'PERFIS DISPONÍVEIS'}
                  </span>
                  <h2>
                    {page === 'adocao'
                      ? 'Conheça quem espera por você'
                      : 'Conheça os animais'}
                  </h2>
                </div>
                <div className="filters" aria-label="Filtrar animais">
                  {(['Todos', 'Cachorro', 'Gato'] as const).map((item) => (
                    <button
                      key={item}
                      className={filter === item ? 'selected' : ''}
                      onClick={() => setFilter(item)}
                    >
                      {item === 'Todos'
                        ? 'Todos'
                        : item === 'Cachorro'
                          ? 'Cães'
                          : 'Gatos'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="animal-grid">
                {pageAnimals.map((animal) => (
                  <article className="animal-card" key={animal.id}>
                    <div
                      className={`animal-art photo-${animal.id}`}
                      role="img"
                      aria-label={`Foto ilustrativa de ${animal.especie.toLowerCase()}`}
                    >
                      <small>{animal.especie}</small>
                    </div>
                    <div className="animal-info">
                      <div className="animal-name">
                        <h3>{animal.nome}</h3>
                        <Heart size={18} />
                      </div>
                      <p className="animal-meta">
                        {animal.idade} <span>•</span> Porte {animal.porte.toLowerCase()}
                      </p>
                      <p>{animal.descricao}</p>
                      <button onClick={() => openInterest(animal)}>
                        {page === 'adocao' ? 'Quero conhecer' : 'Tenho interesse'}{' '}
                        <ArrowRight size={17} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
              <div className="info-note">
                <ShieldCheck size={21} />
                <p>
                  {page === 'adocao'
                    ? 'Toda adoção passa por uma conversa com a equipe para ajudar a encontrar o lar ideal.'
                    : 'A cruza exige avaliação veterinária, exames adequados e decisão responsável dos tutores. O cadastro não garante a realização do encontro.'}
                </p>
              </div>
            </section>
          </>
        )}

        {page === 'contato' && (
          <>
            <PageHero
              eyebrow="FALE COM A GENTE"
              title="Estamos pertinho quando você precisar."
              text="Tire dúvidas, agende uma visita ou venha conhecer nosso espaço."
              emoji="💬"
            />
            <section className="section contact-grid">
              <div className="contact-card">
                <span className="eyebrow">NOSSO CONTATO</span>
                <h2>Vamos conversar?</h2>
                <p>Será um prazer ajudar você e seu pet.</p>
                <div className="contact-line">
                  <Phone />
                  <div>
                    <strong>Telefone</strong>
                    <span>(11) 4002-8922</span>
                  </div>
                </div>
                <div className="contact-line">
                  <Mail />
                  <div>
                    <strong>E-mail</strong>
                    <span>contato@aumigo.com.br</span>
                  </div>
                </div>
                <div className="contact-line">
                  <MapPin />
                  <div>
                    <strong>Endereço demonstrativo</strong>
                    <span>Rua das Patinhas, 123 • São Paulo, SP</span>
                  </div>
                </div>
                <div className="contact-line">
                  <Clock3 />
                  <div>
                    <strong>Horário</strong>
                    <span>Segunda a sábado, 8h às 18h</span>
                  </div>
                </div>
              </div>
              <div className="contact-panel">
                <div className="panel-emoji">🐶</div>
                <h3>Seu pet merece um cuidado especial.</h3>
                <p>Agende uma conversa com nossa equipe.</p>
                <button
                  className="btn btn-primary"
                  onClick={() => setModal('agendamento')}
                >
                  Agendar consulta <ArrowRight size={18} />
                </button>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <div className="footer-main">
          <div>
            <button className="brand footer-brand" onClick={() => navigate('inicio')}>
              <span className="brand-icon">
                <PawPrint size={22} fill="currentColor" />
              </span>
              <span>
                Au<span>Migo</span>
                <small>CLÍNICA VETERINÁRIA</small>
              </span>
            </button>
            <p>Cuidado, carinho e novas histórias para nossos melhores amigos.</p>
          </div>
          <div>
            <h4>Explore</h4>
            {nav.map((item) => (
              <button key={item.id} onClick={() => navigate(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
          <div>
            <h4>Contato</h4>
            <p>
              Rua das Patinhas, 123
              <br />
              São Paulo, SP
            </p>
            <p>
              (11) 4002-8922
              <br />
              contato@aumigo.com.br
            </p>
          </div>
          <div>
            <h4>Horários</h4>
            <p>
              Segunda a sábado
              <br />
              8h às 18h
            </p>
            <span className="social">
              <Instagram size={19} />
            </span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} AuMigo. Projeto educacional.</span>
          <span>
            Feito com carinho para cada patinha <Heart size={13} fill="currentColor" />
          </span>
        </div>
      </footer>

      {feedback && (
        <div className="toast" role="status">
          <Check size={17} />
          {feedback}
          <button aria-label="Fechar aviso" onClick={() => setFeedback('')}>
            <X size={16} />
          </button>
        </div>
      )}
      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <button className="modal-close" onClick={closeModal} aria-label="Fechar">
              <X />
            </button>
            <span className="eyebrow">
              {modal === 'agendamento'
                ? 'AGENDAR CONSULTA'
                : selected?.finalidade === 'adocao'
                  ? 'ADOÇÃO RESPONSÁVEL'
                  : 'CRUZA RESPONSÁVEL'}
            </span>
            <h2 id="modal-title">
              {modal === 'agendamento'
                ? 'Vamos cuidar do seu pet?'
                : `Conheça ${selected?.nome}`}
            </h2>
            <p>
              {modal === 'agendamento'
                ? 'Preencha seus dados para solicitar um horário.'
                : 'Deixe seus dados e a equipe entrará em contato para conversar sobre os próximos passos.'}
            </p>
            <form onSubmit={submitForm}>
              <label>
                Seu nome
                <input name="nome" required minLength={2} placeholder="Nome completo" />
              </label>
              <label>
                E-mail
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="voce@exemplo.com"
                />
              </label>
              <label>
                Telefone
                <input
                  name="telefone"
                  type="tel"
                  required
                  minLength={8}
                  placeholder="(11) 99999-9999"
                />
              </label>
              {modal === 'agendamento' && (
                <label>
                  Nome do pet
                  <input name="petNome" required placeholder="Nome do seu pet" />
                </label>
              )}
              <label>
                Mensagem <span>(opcional)</span>
                <textarea name="mensagem" rows={3} placeholder="Conte um pouco mais..." />
              </label>
              <button className="btn btn-primary submit" type="submit">
                Enviar solicitação <ArrowRight size={18} />
              </button>
              <small className="form-note">
                {useApi
                  ? 'Seus dados serão enviados à clínica.'
                  : 'Modo demonstração: dados salvos apenas neste navegador.'}
              </small>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Service({
  icon,
  title,
  description,
  onClick,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  tone: string;
}) {
  return (
    <article className="service-card">
      <span className={`service-icon ${tone}`}>{icon}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      <button onClick={onClick}>
        Saiba mais <ArrowRight size={16} />
      </button>
    </article>
  );
}
function Detail({
  number,
  icon,
  title,
  text,
}: {
  number: string;
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <article className="detail-card">
      <div>
        <span className="detail-icon">{icon}</span>
        <small>{number}</small>
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}
function PageHero({
  eyebrow,
  title,
  text,
  emoji,
}: {
  eyebrow: string;
  title: string;
  text: string;
  emoji: string;
}) {
  return (
    <section className="page-hero">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      <span className="page-hero-emoji">{emoji}</span>
      <span className="page-hero-shape shape-one" />
      <span className="page-hero-shape shape-two" />
    </section>
  );
}

export default App;
