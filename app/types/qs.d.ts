declare module 'qs' {
  const qs: { stringify(value: object, options: { encode: boolean }): string }
  export default qs
}
