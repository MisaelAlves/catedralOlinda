const express = require('express');
const router = express.Router();

const {
  criarMembro,
  listarMembros,
  buscarMembroPorId,
  atualizarMembro,
  deletarMembro
} = require('../models/membrosModel.js');
const { buscarIgrejaPorId } = require('../models/igrejasModel.js');
const { validarMembro } = require('../validators/membrosValidator.js');

function isCpfDuplicado(error) {
  return (
    error &&
    typeof error.message === 'string' &&
    error.message.includes('UNIQUE constraint failed: membros.cpf')
  );
}

router.get('/', async (req, res) => {
  try {
    const membros = await listarMembros();
    return res.status(200).json(membros);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao listar membros' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const membro = await buscarMembroPorId(req.params.id);

    if (!membro) {
      return res.status(404).json({ erro: 'Membro nao encontrado' });
    }

    return res.status(200).json(membro);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao buscar membro' });
  }
});

router.post('/', async (req, res) => {
  try {
    const validation = validarMembro(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        erro: 'Dados invalidos para criar membro.',
        validation
      });
    }

    const igreja = await buscarIgrejaPorId(req.body.igreja_id);

    if (!igreja) {
      return res.status(404).json({ erro: 'Igreja nao encontrada' });
    }

    const novoMembro = await criarMembro(req.body);
    return res.status(201).json(novoMembro);
  } catch (error) {
    if (isCpfDuplicado(error)) {
      return res.status(409).json({ erro: 'CPF ja cadastrado para outro membro' });
    }

    return res.status(500).json({ erro: 'Erro ao criar membro' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const membro = await buscarMembroPorId(req.params.id);

    if (!membro) {
      return res.status(404).json({ erro: 'Membro nao encontrado' });
    }

    const validation = validarMembro(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        erro: 'Dados invalidos para atualizar membro.',
        validation
      });
    }

    const igreja = await buscarIgrejaPorId(req.body.igreja_id);

    if (!igreja) {
      return res.status(404).json({ erro: 'Igreja nao encontrada' });
    }

    const resultado = await atualizarMembro(req.params.id, req.body);
    return res.status(200).json(resultado);
  } catch (error) {
    if (isCpfDuplicado(error)) {
      return res.status(409).json({ erro: 'CPF ja cadastrado para outro membro' });
    }

    return res.status(500).json({ erro: 'Erro ao atualizar membro' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const membro = await buscarMembroPorId(req.params.id);

    if (!membro) {
      return res.status(404).json({ erro: 'Membro nao encontrado' });
    }

    await deletarMembro(req.params.id);
    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao deletar membro' });
  }
});

module.exports = router;
