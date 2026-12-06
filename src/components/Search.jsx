
import { useState } from 'react';
import { Form, Button } from 'react-bootstrap';
import * as Yup from 'yup';

export default function Search({ onSubmit }) {
  // Schema de validação com Yup
  const schema = Yup.object().shape({
    no_entidade: Yup.string()
      .trim()
      .required('O nome da instituição é obrigatório'),

    no_municipio: Yup.string()
      .trim()
      .required('O município é obrigatório'),

    sg_uf: Yup.string()
      .trim()
      .required('A UF é obrigatória'),

    qt_mat_bas: Yup.number()
      .transform((value, originalValue) =>
        originalValue === '' ? undefined : value
      )
      .typeError('Informe uma quantidade válida')
      .required('A quantidade de matrículas é obrigatória')
      .integer('Informe um número inteiro')
      .min(0, 'A quantidade não pode ser negativa'),
  });

  const [form, setForm] = useState({
    no_entidade: '',
    no_municipio: '',
    sg_uf: 'PB',
    qt_mat_bas: '',
    errors: {},
  });

  // Controla as alterações dos campos
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prevState) => ({
      ...prevState,
      [name]: value,
      errors: {
        ...prevState.errors,
        [name]: '',
      },
    }));
  };

  // Valida os campos utilizando Yup
  const validateForm = async () => {
    try {
      await schema.validate(form, { abortEarly: false });

      setForm((prevState) => ({
        ...prevState,
        errors: {},
      }));

      return true;
    } catch (error) {
      if (!(error instanceof Yup.ValidationError)) {
        throw error;
      }

      const errors = {};

      error.inner.forEach((validationError) => {
        errors[validationError.path] = validationError.message;
      });

      setForm((prevState) => ({
        ...prevState,
        errors,
      }));

      return false;
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const isValid = await validateForm();

    if (isValid) {
    const dados = {
      no_entidade: form.no_entidade,
      no_municipio: form.no_municipio,
      sg_uf: form.sg_uf,
      qt_mat_bas: Number(form.qt_mat_bas),
    };

  onSubmit(dados);
}
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Form.Group className="mb-3">
        <Form.Label>Nome da instituição</Form.Label>
        <Form.Control
          name="no_entidade"
          value={form.no_entidade}
          onChange={handleChange}
          isInvalid={!!form.errors.no_entidade}
        />
        <Form.Control.Feedback type="invalid">
          {form.errors.no_entidade}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Município</Form.Label>
        <Form.Control
          name="no_municipio"
          value={form.no_municipio}
          onChange={handleChange}
          isInvalid={!!form.errors.no_municipio}
        />
        <Form.Control.Feedback type="invalid">
          {form.errors.no_municipio}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>UF</Form.Label>
        <Form.Control
          name="sg_uf"
          value={form.sg_uf}
          onChange={handleChange}
          isInvalid={!!form.errors.sg_uf}
        />
        <Form.Control.Feedback type="invalid">
          {form.errors.sg_uf}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Quantidade de matrículas</Form.Label>
        <Form.Control
          type="number"
          name="qt_mat_bas"
          value={form.qt_mat_bas}
          onChange={handleChange}
          isInvalid={!!form.errors.qt_mat_bas}
        />
        <Form.Control.Feedback type="invalid">
          {form.errors.qt_mat_bas}
        </Form.Control.Feedback>
      </Form.Group>

      <Button type="submit">
        Cadastrar instituição
      </Button>
    </Form>
  );
}
