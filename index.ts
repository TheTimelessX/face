import {
    ArgvFace, ArgvEvents,
    ArgvType
} from "./interfaces";
import { EventEmitter } from "events";
import { randomUUID } from "crypto";
import { test } from "node:test";

export class Face extends EventEmitter {
    private argvs: ArgvFace[];
    private stringList: string[];

    constructor(stringList: string[] = []){
        super();
        this.stringList = stringList.length == 0 ? process.argv : stringList;
        this.argvs = [];
    }

    emit<K extends keyof ArgvEvents>(event: K, ...args: Parameters<ArgvEvents[K]>): boolean {
        return super.emit(event, ...args);
    }

    on<K extends keyof ArgvEvents>(event: K, listener: ArgvEvents[K]): this {
        return super.on(event, listener);
    }

    async getHyperArgvs(){
        return new Promise<ArgvFace[]>(async (resolve, reject) => {
            resolve(this.argvs);
        })
    }

    async getArgvs(){
        return new Promise<string[]>(async (resolve, reject) => {
            resolve(process.argv);
        })
    }

    
    add(flag: string): Promise<ArgvFace>;
    add(flag: string, type: ArgvType): Promise<ArgvFace>;

    async add(...args: [string] | [string, ArgvType]){
        let cleaned_flag: string;

        if (args[0].startsWith("--")){
            cleaned_flag = args[0].slice(2, args[0].length);
        } else if (args[0].startsWith("-")){
            cleaned_flag = args[0].slice(1, args[0].length);
        } else {
            cleaned_flag = args[0];
        }

        let data = {
            flag: args[0],
            type: args[1] != null || args[1] != undefined ? args[1] : "guide",
            cleaned_flag: cleaned_flag,
            flag_id: randomUUID()
        }

        this.argvs.push(data)
        
        return data;
    }

    async show(){
        for (let ar of this.argvs){
            console.log(`[+] flag: ${ar.flag}\n[+] cleaned flag: ${ar.cleaned_flag}\n[+] flag type: ${ar.type}\n[+] flag id: ${ar.flag_id}\n[+] description: ${ar.description}\n\n`)
        }

    }

    async showAsTable(){
        console.table(this.argvs)
    }

    async defineDescription(flag_id: string, description: string){
        for (let flag of this.argvs){
            if (flag.flag_id == flag_id){
                flag.description = description;
                return true;
            }
        }

        return false;

    }

    async getFlagById(flag_id: string){
        for (let flag of this.argvs){
            if (flag.flag_id == flag_id){
                return flag;
            }
        }

        return {}

    }

    async analysis(){
        for (let stl of this.stringList){
            for (let flag of this.argvs){
                if (flag.type == "guide" && stl.split(' ')[0] == flag.flag){
                    if (this.eventNames().includes("guide")){
                        this.emit("guide", {
                            flag: flag.flag,
                            flag_id: flag.flag_id,
                            cleaned_flag: flag.cleaned_flag,
                            description: flag.description,
                            type: flag.type,
                            value: stl.split(' ')[1]
                        })
                    }
                } else if (stl.startsWith(flag.flag) && stl.includes("=") && stl.split("=")[0] == flag.flag){
                    if (this.eventNames().includes("prime")){
                        this.emit("prime", {
                            flag: flag.flag,
                            flag_id: flag.flag_id,
                            cleaned_flag: flag.cleaned_flag,
                            description: flag.description,
                            type: flag.type,
                            value: stl.split('=')[1]
                        })
                    }
                } else if (flag.flag == stl){
                    if (this.eventNames().includes("store")){
                        this.emit("guide", {
                            flag: flag.flag,
                            flag_id: flag.flag_id,
                            cleaned_flag: flag.cleaned_flag,
                            description: flag.description,
                            type: flag.type,
                            value: true
                        })
                    }
                }
            }
        }
    }

}

// let face = new Face();

// face.add("-h", "store").then(async (thearg) => {
//     await face.defineDescription(
//         thearg.flag_id,
//         "help command"
//     )
// })

// face.add("--help", "store").then(async (thearg) => {
//     await face.defineDescription(
//         thearg.flag_id,
//         "help command"
//     )
// })

// face.on("store", async (theflag) => {
//     console.log(theflag);
// })

// face.analysis();

// test("adding flags [async]", async () => {
//     await face.add("-h", "guide");
//     await face.add("--hello", "guide");
// })

// test("adding flags [sync]", () => {
//     face.add("-h", "guide");
//     face.add("--hello", "guide");
// })

// // test("get argvs [async]", async () => {
// //     await face.getHyperArgvs().then(async (arg) => {
// //         console.log(arg);
// //     })
// // })

// test("get argvs [sync]", () => {
//     face.getHyperArgvs().then((arg) => {
//         console.log(arg);
//     })
// })

// test("show args [async]", async () => {
//     await face.show();
// })

// test("show args [async]", async () => {
//     await face.showAsTable();
// })