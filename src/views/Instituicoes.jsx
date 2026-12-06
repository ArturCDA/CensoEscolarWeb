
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
  Modal
} from 'react-bootstrap';

import { FaTrash, FaPlus } from 'react-icons/fa';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import Search from '../components/Search';

function Instituicoes() {
  const [instituicoes, setInstituicoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  const [termoBusca, setTermoBusca] = useState('');
  const [showAdicionar, setShowAdicionar] = useState(false);
  
  

  // Busca as instituições na API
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

  // Organiza o ranking das 10 instituições com mais matrículas
  const ranking = useMemo(() => {
    return [...instituicoes]
      .sort(
        (a, b) =>
          Number(b.qt_mat_bas) - Number(a.qt_mat_bas)
      )
      .slice(0, 10);
  }, [instituicoes]);

  // Filtra instituições pelo nome ou município
  const instituicoesFiltradas = instituicoes.filter((instituicao) => {
    return (
      instituicao.no_entidade.toLowerCase().includes(termoBusca.toLowerCase()) ||
      instituicao.no_municipio.toLowerCase().includes(termoBusca.toLowerCase())
    );
  });

  // Executa a pesquisa
  const buscarHandleClick = () => {
    setTermoBusca(busca);
  };


  const handleShowAdicionar = () => {
  setShowAdicionar(!showAdicionar);
};


const adicionarHandleClick = (dados) => {
  fetch('http://localhost:5000/instituicoesensino', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...dados,
      qt_mat_bas: Number(dados.qt_mat_bas),
    }),
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error('Não foi possível cadastrar a instituição.');
      }

      return response.json();
    })
    .then((criada) => {
      setInstituicoes((anteriores) => [...anteriores, criada]);
      setShowAdicionar(false);
    })
    .catch((error) => {
      console.error('Erro ao cadastrar instituição:', error);
      window.alert('Não foi possível cadastrar a instituição.');
    });
};

  // Remove uma instituição pelo ID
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
          anteriores.filter(
            (instituicao) => instituicao.id !== id
          )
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
            <Button onClick={handleShowAdicionar}>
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
                    <Button
                      variant="outline-danger"
                      size="sm"
                      title="Excluir instituição"
                      aria-label={`Excluir ${instituicao.no_entidade}`}
                      onClick={() => removerHandleClick(instituicao.id)}
                    >
                      <FaTrash />
                    </Button>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </Table>
      )}
  <Modal show={showAdicionar} onHide={handleShowAdicionar}>
  <Modal.Header closeButton>
    <Modal.Title>Adicionar instituição</Modal.Title>
  </Modal.Header>

  <Modal.Body>
    <Search onSubmit={adicionarHandleClick} />
  </Modal.Body>
  </Modal>

  
    </Container>
  );
}

export default Instituicoes;
