"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Utilizador = void 0;
class Utilizador {
    props;
    constructor(props) {
        this.props = props;
    }
    static criar(props) {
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
exports.Utilizador = Utilizador;
