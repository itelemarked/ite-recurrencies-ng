import { isBoolean, isInterface, isString } from "@shared/utils/type-guards/type-guards";


export type Todo = {
  title: string;
  completed: boolean;
}

export const isTodo = isInterface<Todo>({
  title: [isString],
  completed: [isBoolean]
})

