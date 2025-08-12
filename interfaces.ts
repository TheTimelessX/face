export type ArgvType = "store" /** only need to call */ | 
                       "prime" /** need to write value by = */ |
                       "guide" /** get value infront of flag */


export interface ArgvFace {
    type: ArgvType;
    flag: string;
    cleaned_flag: string;
    flag_id: string;
    description?: string;
}

export interface ArgvCallback extends ArgvFace {
    value?: string | number | boolean | any;
}


export interface ArgvEvents {
    store: (arg: ArgvCallback) => void;
    prime: (arg: ArgvCallback) => void;
    guide: (arg: ArgvCallback) => void;
}