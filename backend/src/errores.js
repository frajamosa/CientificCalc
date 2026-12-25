/** Error previsto de la API: lleva un código estable y un mensaje para el usuario. */
export class ErrorApi extends Error {
  constructor(codigo, mensaje, estado) {
    super(mensaje)
    this.name = 'ErrorApi'
    this.codigo = codigo
    this.estado = estado
  }
}

/** La expresión se recibió bien, pero no se puede evaluar (HTTP 422). */
export class ErrorCalculo extends ErrorApi {
  constructor(codigo, mensaje) {
    super(codigo, mensaje, 422)
    this.name = 'ErrorCalculo'
  }
}

export const peticionInvalida = (mensaje) => new ErrorApi('PETICION_INVALIDA', mensaje, 400)
