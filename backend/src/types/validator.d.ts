declare module "validator" {
  interface Validator {
    isEmail(str: string): boolean;
  }
  const validator: Validator;
  export default validator;
}
