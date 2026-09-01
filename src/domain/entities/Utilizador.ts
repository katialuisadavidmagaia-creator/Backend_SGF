import { Role } from '../../shared/constants/roles';

export interface UtilizadorProps {
  id: string;
  nome: string;
  email: string;
  senha: string; // hash
  role: Role;
  ativo: boolean;
  criadoEm: Date;
  atualizadoEm: Date;
}

export class Utilizador {
  private constructor(private props: UtilizadorProps) {}

  static criar(props: UtilizadorProps): Utilizador {
    return new Utilizador(props);
  }

  get id() { return this.props.id; }
  get nome() { return this.props.nome; }
  get email() { return this.props.email; }
  get senha() { return this.props.senha; }
  get role() { return this.props.role; }
  get ativo() { return this.props.ativo; }

  paraResponsePublico() {
    const { senha, ...resto } = this.props;
    return resto;
  }
}