/** Shape check only. Written so that no input, however long, makes it slow. */
const EMAIL = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

export const isEmail = (value: string) => value.length <= 400 && EMAIL.test(value);
