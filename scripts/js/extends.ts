/** ES5-style parasitic combination inheritance. */
interface ParentInstance {
  name: string;
  hobbies: string[];
  getName(): string;
}

interface ChildInstance extends ParentInstance {
  age: number;
}

function extendsImpl(
  parent: { prototype: object },
  child: { prototype: object },
) {
  const proto = Object.create(parent.prototype);
  proto.constructor = child;
  child.prototype = proto;
  Object.setPrototypeOf(child, parent);
}

function Parent(this: ParentInstance, name: string) {
  this.name = name;
  this.hobbies = ["reading"];
}

Parent.prototype.getName = function (this: ParentInstance) {
  return this.name;
};

function Child(this: ChildInstance, name: string, age: number) {
  Parent.call(this, name);
  this.age = age;
}

extendsImpl(Parent, Child);

const ChildConstructor = Child as unknown as new (
  name: string,
  age: number,
) => ChildInstance;
const child = new ChildConstructor("Alice", 23);
const child2 = new ChildConstructor("Bob", 24);

child.name = "Cook";
console.log(child.name);
console.log(child2.name);

child2.hobbies.push("coding");
console.log(child.hobbies);
console.log(child2.hobbies);

console.log(child.getName());
console.log(child2.getName());

export {};
