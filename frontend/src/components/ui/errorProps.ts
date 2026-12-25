/** Props that tie an input to its error message. */
export const errorProps = (id: string, error?: string) => ({ 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-error` : undefined })
