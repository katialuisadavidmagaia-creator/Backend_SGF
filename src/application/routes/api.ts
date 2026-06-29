import express  from "express";
import { FuncionarioController } from "../../interface/controller/funcionarios";
import { autenticar, autorizar } from "../middleware/middleware";

const funcionariosController = new FuncionarioController();

const route = express.Router();
route.post("/auth/solicitar-recuperacao", funcionariosController.solicitarRecuperacao.bind(funcionariosController));
route.post("/auth/redefinir-password",    funcionariosController.redefinirPassword.bind(funcionariosController));
route.post("/funcionarios", funcionariosController.createFuncionario);
route.get("/funcionarios", funcionariosController.listAllFuncionario);
route.post("/auth/login", funcionariosController.login);


route.post("/auth/registo", funcionariosController.createFuncionario);


route.put("/funcionario/:id",funcionariosController.updateFuncionario);
route.get("/funcionario/:id", funcionariosController.getFuncionarioById);
route.delete("/funcionario/:id",funcionariosController.deleteFuncionario);

route.get(
  "/funcionarios",
  autenticar,
  autorizar("funcionarios", "ver"),
  funcionariosController.listAllFuncionario.bind(funcionariosController)
);
 
route.post(
  "/funcionarios",
  autenticar,
  autorizar("funcionarios", "criar"),
  funcionariosController.createFuncionario.bind(funcionariosController)
);
 
route.get(
  "/funcionario/:id",
  autenticar,
  autorizar("funcionarios", "ver"),
  funcionariosController.getFuncionarioById.bind(funcionariosController)
);
 
route.put(
  "/funcionario/:id",
  autenticar,
  autorizar("funcionarios", "editar"),
  funcionariosController.updateFuncionario.bind(funcionariosController)
);
 
route.delete(
  "/funcionario/:id",
  autenticar,
  autorizar("funcionarios", "eliminar"),
  funcionariosController.deleteFuncionario.bind(funcionariosController)
);
export { route }