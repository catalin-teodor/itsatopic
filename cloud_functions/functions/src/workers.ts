export interface Workers {
    [key: string]: (options: any) => Promise<any>
}