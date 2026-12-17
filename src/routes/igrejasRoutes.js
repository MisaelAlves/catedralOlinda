const express = require('express');
const router = express.Router();
const { validarIgreja } = require('../validators/igrejasValidator.js');
const { contarMembrosPorIgreja } = require('../models/membrosModel.js');

const {
  criarIgreja,
  listarIgrejas,
  buscarIgrejaPorId,
  atualizarIgreja,
  deletarIgreja
} = require('../models/igrejasModel.js');

router.get('/', async (req, res) => {
  try {
    const igrejas = await listarIgrejas();
    return res.status(200).json(igrejas);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao listar igrejas' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const igreja = await buscarIgrejaPorId(req.params.id);

    if (!igreja) {
      return res.status(404).json({ erro: 'Igreja nao encontrada' });
    }

    return res.status(200).json(igreja);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao buscar igreja' });
  }
});

router.post('/', async (req, res) => {
  try {
    const validation = validarIgreja(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        erro: 'Dados invalidos para criar igreja.',
        validation
      });
    }

    const novaIgreja = await criarIgreja(req.body);
    return res.status(201).json(novaIgreja);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao criar igreja' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const igreja = await buscarIgrejaPorId(req.params.id);

    if (!igreja) {
      return res.status(404).json({ erro: 'Igreja nao encontrada' });
    }

    const validation = validarIgreja(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        erro: 'Dados invalidos para atualizar igreja.',
        validation
      });
    }

    const resultado = await atualizarIgreja(req.params.id, req.body);
    return res.status(200).json(resultado);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao atualizar igreja' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const igreja = await buscarIgrejaPorId(req.params.id);

    if (!igreja) {
      return res.status(404).json({ erro: 'Igreja nao encontrada' });
    }

    const totalMembros = await contarMembrosPorIgreja(req.params.id);

    if (totalMembros > 0) {
      return res.status(409).json({
        erro: 'Nao e possivel excluir a igreja porque existem membros vinculados'
      });
    }

    await deletarIgreja(req.params.id);
    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao deletar igreja' });
  }
});

module.exports = router;
