export interface ServerResponse<T> {
  payload?: T
  message?: string
  success?: boolean
}
