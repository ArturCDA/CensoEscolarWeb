
import { useEffect, useState } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';
import * as Yup from 'yup';

const API_LOCALIDADES = 'http://localhost:5000';

const dadosVazios = {
  no_entidade: '',
  co_entidade: '',
  no_uf: '',
  sg_uf: '',
  co_uf: '',
  no_municipio: '',
  co_municipio: '',
  nu_ano_censo: 2025,
  qt_mat_bas: '',
};

const schema = Yup.object().shape({
  no_entidade: Yup.string()
    .trim()
    .required('O nome da instituição é obrigatório'),

  co_entidade: Yup.number()
    .transform((value, originalValue) =>
      originalValue === '' ? undefined : value
    )
    .typeError('Informe um código válido')
    .required('O código da instituição é obrigatório')
    .integer('O código deve ser um número inteiro'),

  no_uf: Yup.string()
    .required('A UF é obrigatória'),

  sg_uf: Yup.string()
    .required('A sigla da UF é obrigatória'),

  co_uf: Yup.number()
    .required('Selecione uma UF'),

  no_municipio: Yup.string()
    .required('O município é obrigatório'),

  co_municipio: Yup.number()
    .required('Selecione um município'),

  nu_ano_censo: Yup.number()
    .required('O ano do censo é obrigatório')
    .integer('O ano deve ser um número inteiro'),

  qt_mat_bas: Yup.number()
    .transform((value, originalValue) =>
      originalValue === '' ? undefined : value
    )
    .typeError('Informe uma quantidade válida')
    .required('A quantidade de matrículas é obrigatória')
    .integer('Informe um número inteiro')
    .min(0, 'A quantidade não pode ser negativa'),
});

export default function Search({
  onSubmit,
  onCancel,
  initialData = null,
  submitLabel = 'Cadastrar instituição',
}) {
  const [formData, setFormData] = useState(() => ({
  ...dadosVazios,
  ...(initialData || {}),
}));
  const [errors, setErrors] = useState({});
  const [ufs, setUfs] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [erroApi, setErroApi] = useState('');
  const [carregandoMunicipios, setCarregandoMunicipios] = useState(false);

  // Carrega os estados da API simulada.
  useEffect(() => {
    fetch(`${API_LOCALIDADES}/estados?_sort=nome`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Não foi possível carregar os estados.');
        }

        return response.json();
      })
      .then(setUfs)
      .catch((error) => {
        console.error('Erro ao carregar estados:', error);
        setErroApi('Não foi possível carregar os estados. Verifique a API de localidades.');
      });
  }, []);

  // Carrega os municípios da instituição selecionada durante a edição.
useEffect(() => {
  if (!initialData?.co_uf) {
    return;
  }

  fetch(
    `${API_LOCALIDADES}/municipios?uf_id=${initialData.co_uf}&_sort=nome`
  )
    .then((response) => {
      if (!response.ok) {
        throw new Error('Não foi possível carregar os municípios.');
      }

      return response.json();
    })
    .then((dados) => {
      setMunicipios(dados);
    })
    .catch((error) => {
      console.error('Erro ao carregar municípios:', error);
      setErroApi('Não foi possível carregar os municípios.');
    });
}, [initialData]);

  // Atualiza os dados da UF e carrega seus municípios.
  const handleUfChange = async (event) => {
    const codigoUf = event.target.value;

    const ufSelecionada = ufs.find(
      (uf) => uf.id === Number(codigoUf)
    );

    setFormData((prev) => ({
      ...prev,
      no_uf: ufSelecionada?.nome || '',
      sg_uf: ufSelecionada?.sigla || '',
      co_uf: ufSelecionada?.id || '',
      no_municipio: '',
      co_municipio: '',
    }));

    setMunicipios([]);
    setErroApi('');

    setErrors((prev) => ({
      ...prev,
      no_uf: '',
      sg_uf: '',
      co_uf: '',
      no_municipio: '',
      co_municipio: '',
    }));

    if (!codigoUf) {
      return;
    }

    setCarregandoMunicipios(true);

    try {
      const response = await fetch(
        `${API_LOCALIDADES}/municipios?uf_id=${codigoUf}&_sort=nome`
      );

      if (!response.ok) {
        throw new Error('Não foi possível carregar os municípios.');
      }

      const dados = await response.json();
      setMunicipios(dados);
    } catch (error) {
      console.error('Erro ao carregar municípios:', error);
      setErroApi('Não foi possível carregar os municípios.');
    } finally {
      setCarregandoMunicipios(false);
    }
  };

  // Atualiza o município selecionado.
  const handleMunicipioChange = (event) => {
    const codigoMunicipio = event.target.value;

    const municipioSelecionado = municipios.find(
      (municipio) => municipio.id === Number(codigoMunicipio)
    );

    setFormData((prev) => ({
      ...prev,
      no_municipio: municipioSelecionado?.nome || '',
      co_municipio: municipioSelecionado?.id || '',
    }));

    setErrors((prev) => ({
      ...prev,
      no_municipio: '',
      co_municipio: '',
    }));
  };

  // Atualiza os campos digitados pelo usuário.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }));
  };

  // Valida todos os campos.
  const validateForm = async () => {
    try {
      await schema.validate(formData, { abortEarly: false });
      setErrors({});
      return true;
    } catch (error) {
      if (!(error instanceof Yup.ValidationError)) {
        throw error;
      }

      const novosErros = {};

      error.inner.forEach((item) => {
        novosErros[item.path] = item.message;
      });

      setErrors(novosErros);
      return false;
    }
  };

  // Envia os dados para cadastro ou edição.
  const handleSubmit = async (event) => {
    event.preventDefault();

    const valido = await validateForm();

    if (!valido) {
      return;
    }

    const dados = {
      ...formData,
      no_entidade: formData.no_entidade.trim(),
      co_entidade: Number(formData.co_entidade),
      co_uf: Number(formData.co_uf),
      co_municipio: Number(formData.co_municipio),
      nu_ano_censo: Number(formData.nu_ano_censo),
      qt_mat_bas: Number(formData.qt_mat_bas),
    };

    await onSubmit(dados);
  };

  return (
    <Form onSubmit={handleSubmit}>
      {erroApi && (
        <Alert variant="danger">
          {erroApi}
        </Alert>
      )}

      <Form.Group className="mb-3">
        <Form.Label>Nome da instituição</Form.Label>
        <Form.Control
          name="no_entidade"
          value={formData.no_entidade}
          onChange={handleChange}
          isInvalid={!!errors.no_entidade}
        />
        <Form.Control.Feedback type="invalid">
          {errors.no_entidade}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Código da instituição</Form.Label>
        <Form.Control
          type="number"
          name="co_entidade"
          value={formData.co_entidade}
          onChange={handleChange}
          isInvalid={!!errors.co_entidade}
        />
        <Form.Control.Feedback type="invalid">
          {errors.co_entidade}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>UF</Form.Label>
        <Form.Select
          value={formData.co_uf}
          onChange={handleUfChange}
          isInvalid={!!errors.co_uf}
        >
          <option value="">Selecione uma UF</option>

          {ufs.map((uf) => (
            <option key={uf.id} value={uf.id}>
              {uf.nome} ({uf.sigla})
            </option>
          ))}
        </Form.Select>
        <Form.Control.Feedback type="invalid">
          {errors.co_uf}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Nome da UF</Form.Label>
        <Form.Control
          value={formData.no_uf}
          readOnly
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Sigla da UF</Form.Label>
        <Form.Control
          value={formData.sg_uf}
          readOnly
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Código da UF</Form.Label>
        <Form.Control
          value={formData.co_uf}
          readOnly
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Município</Form.Label>
        <Form.Select
          value={formData.co_municipio}
          onChange={handleMunicipioChange}
          disabled={!formData.co_uf || carregandoMunicipios || municipios.length === 0}
          isInvalid={!!errors.co_municipio}
        >
          <option value="">
            {carregandoMunicipios
              ? 'Carregando municípios...'
              : 'Selecione um município'}
          </option>

          {municipios.map((municipio) => (
            <option key={municipio.id} value={municipio.id}>
              {municipio.nome}
            </option>
          ))}
        </Form.Select>
        <Form.Control.Feedback type="invalid">
          {errors.co_municipio}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Código do município</Form.Label>
        <Form.Control
          value={formData.co_municipio}
          readOnly
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Ano do Censo</Form.Label>
        <Form.Control
          type="number"
          name="nu_ano_censo"
          value={formData.nu_ano_censo}
          onChange={handleChange}
          isInvalid={!!errors.nu_ano_censo}
        />
        <Form.Control.Feedback type="invalid">
          {errors.nu_ano_censo}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Quantidade de matrículas</Form.Label>
        <Form.Control
          type="number"
          name="qt_mat_bas"
          value={formData.qt_mat_bas}
          onChange={handleChange}
          isInvalid={!!errors.qt_mat_bas}
        />
        <Form.Control.Feedback type="invalid">
          {errors.qt_mat_bas}
        </Form.Control.Feedback>
      </Form.Group>

            <div className="d-flex gap-2">
        <Button type="submit">
          {submitLabel}
        </Button>

        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
        >
          Cancelar
        </Button>
      </div>
    </Form>
  );
}
