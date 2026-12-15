
import { useEffect, useMemo, useState } from 'react';
import {
  Container,
  Table,
  Badge,
  Button,
  Alert,
  Spinner,
  Form,
  Col,
  Row,
  OverlayTrigger,
  Tooltip,
  Modal,
} from 'react-bootstrap';

import { FaTrash, FaPlus, FaEdit } from 'react-icons/fa';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import Search from '../components/Search';

function Instituicoes() {
  const [instituicoes, setInstituicoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  const [termoBusca, setTermoBusca] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [instituicaoEditando, setInstituicaoEditando] = useState(null);

  // Busca as instituições na API.
  useEffect(() => {
    fetch('http://localhost:5000/instituicoesensino')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Não foi possível carregar as instituições.');
        }

        return response.json();
      })
      .then((dados) => {
        setInstituicoes(dados);
      })
      .catch((error) => {
        console.error('Erro ao buscar instituições:', error);
        setErro(
          'Não foi possível carregar as instituições. Verifique se a API está funcionando.'
        );
      })
      .finally(() => {
        setCarregando(false);
      });
  }, []);

  // Organiza o ranking das 10 instituições com mais matrículas.
  const ranking = useMemo(() => {
    return [...instituicoes]
      .sort(
        (a, b) => Number(b.qt_mat_bas) - Number(a.qt_mat_bas)
      )
      .slice(0, 10);
  }, [instituicoes]);

  // Filtra instituições pelo nome ou município.
  const instituicoesFiltradas = instituicoes.filter((instituicao) => {
    return (
      instituicao.no_entidade.toLowerCase().includes(termoBusca.toLowerCase()) ||
      instituicao.no_municipio.toLowerCase().includes(termoBusca.toLowerCase())
    );
  });

  // Executa a pesquisa.
  const buscarHandleClick = () => {
    setTermoBusca(busca);
  };

  // Abre o modal para cadastrar uma instituição.
  const abrirModalAdicionar = () => {
    setInstituicaoEditando(null);
    setShowModal(true);
  };

  // Abre o modal preenchido com os dados da instituição selecionada.
  const abrirModalEdicao = (instituicao) => {
    setInstituicaoEditando(instituicao);
    setShowModal(true);
  };

  // Fecha o modal e limpa a instituição selecionada.
  const fecharModal = () => {
    setShowModal(false);
    setInstituicaoEditando(null);
  };

  // Prepara os dados do formulário para enviar à API.
  const transformarDadosDTO = (dados) => {
    return {
      no_entidade: dados.no_entidade,
      co_entidade: Number(dados.co_entidade),
      no_uf: dados.no_uf,
      sg_uf: dados.sg_uf,
      co_uf: Number(dados.co_uf),
      no_municipio: dados.no_municipio,
      co_municipio: Number(dados.co_municipio),
      nu_ano_censo: Number(dados.nu_ano_censo),
      qt_mat_bas: Number(dados.qt_mat_bas),
    };
  };

  // Cadastra uma instituição na API.
  const adicionarHandleClick = async (dados) => {
    const instituicao = transformarDadosDTO(dados);

    try {
      const response = await fetch(
        'http://localhost:5000/instituicoesensino',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(instituicao),
        }
      );

      if (!response.ok) {
        throw new Error('Não foi possível cadastrar a instituição.');
      }

      const criada = await response.json();

      setInstituicoes((anteriores) => [...anteriores, criada]);
      fecharModal();
    } catch (error) {
      console.error('Erro ao cadastrar instituição:', error);
      window.alert('Não foi possível cadastrar a instituição.');
    }
  };

  // Atualiza uma instituição existente na API.
  const editarHandleClick = async (dados) => {
    if (!instituicaoEditando) {
      return;
    }

    const dadosAtualizados = {
      // Preserva os campos originais que não fazem parte do formulário.
      ...instituicaoEditando,
      ...transformarDadosDTO(dados),
    };

    try {
      const response = await fetch(
        `http://localhost:5000/instituicoesensino/${instituicaoEditando.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(dadosAtualizados),
        }
      );

      if (!response.ok) {
        throw new Error('Não foi possível atualizar a instituição.');
      }

      const atualizada = await response.json();

      setInstituicoes((anteriores) =>
        anteriores.map((instituicao) =>
          instituicao.id === instituicaoEditando.id
            ? atualizada
            : instituicao
        )
      );

      fecharModal();
    } catch (error) {
      console.error('Erro ao atualizar instituição:', error);
      window.alert('Não foi possível atualizar a instituição.');
    }
  };

  // Remove uma instituição pelo ID.
  const removerHandleClick = (id) => {
    const confirmar = window.confirm(
      'Tem certeza de que deseja excluir esta instituição?'
    );

    if (!confirmar) {
      return;
    }

    fetch(`http://localhost:5000/instituicoesensino/${id}`, {
      method: 'DELETE',
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Não foi possível excluir a instituição.');
        }

        setInstituicoes((anteriores) =>
          anteriores.filter((instituicao) => instituicao.id !== id)
        );
      })
      .catch((error) => {
        console.error('Erro ao excluir instituição:', error);
        window.alert('Erro ao excluir a instituição. Tente novamente.');
      });
  };

  if (carregando) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status" />
        <p className="mt-2">Carregando instituições...</p>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <h1 className="mb-3">
        Instituições de Ensino da Paraíba
      </h1>

      <p className="text-muted">
        As 10 instituições com maior número de matrículas
        na educação básica, conforme o Censo Escolar 2025.
      </p>

      <Row className="pt-4 mb-4">
        <Col xs={10} lg={10}>
          <Form.Control
            type="text"
            placeholder="Pesquisar instituição ou município..."
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                buscarHandleClick();
              }
            }}
          />
        </Col>

        <Col xs={2} lg={2} className="d-flex gap-2">
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip>Buscar</Tooltip>}
          >
            <Button onClick={buscarHandleClick}>
              <FaMagnifyingGlass />
            </Button>
          </OverlayTrigger>

          <OverlayTrigger
            placement="top"
            overlay={<Tooltip>Adicionar</Tooltip>}
          >
            <Button onClick={abrirModalAdicionar}>
              <FaPlus />
            </Button>
          </OverlayTrigger>
        </Col>
      </Row>

      {erro && (
        <Alert variant="danger">
          {erro}
        </Alert>
      )}

      {!erro && (
        <Table striped bordered hover responsive>
          <thead className="table-dark">
            <tr>
              <th>Posição</th>
              <th>Instituição de Ensino</th>
              <th>Município</th>
              <th>UF</th>
              <th>Matrículas</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            {(termoBusca ? instituicoesFiltradas : ranking).map(
              (instituicao, index) => (
                <tr key={instituicao.id}>
                  <td>
                    <Badge bg="primary">
                      {index + 1}º
                    </Badge>
                  </td>

                  <td>{instituicao.no_entidade}</td>
                  <td>{instituicao.no_municipio}</td>
                  <td>{instituicao.sg_uf}</td>

                  <td>
                    {Number(instituicao.qt_mat_bas).toLocaleString('pt-BR')}
                  </td>

                  <td className="text-center">
                    <div className="d-flex justify-content-center gap-2">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        title="Editar instituição"
                        aria-label={`Editar ${instituicao.no_entidade}`}
                        onClick={() => abrirModalEdicao(instituicao)}
                      >
                        <FaEdit />
                      </Button>

                      <Button
                        variant="outline-danger"
                        size="sm"
                        title="Excluir instituição"
                        aria-label={`Excluir ${instituicao.no_entidade}`}
                        onClick={() => removerHandleClick(instituicao.id)}
                      >
                        <FaTrash />
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </Table>
      )}

      <Modal show={showModal} onHide={fecharModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {instituicaoEditando
              ? 'Editar instituição'
              : 'Adicionar instituição'}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Search
            key={instituicaoEditando?.id ?? 'nova-instituicao'}
            initialData={instituicaoEditando}
            onCancel={fecharModal}
            submitLabel={
              instituicaoEditando
                ? 'Salvar alterações'
                : 'Cadastrar instituição'
            }
            onSubmit={
              instituicaoEditando
                ? editarHandleClick
                : adicionarHandleClick
            }
          />
        </Modal.Body>
      </Modal>
    </Container>
  );
}

export default Instituicoes;
