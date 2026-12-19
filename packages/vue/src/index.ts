import {defineComponent,h} from 'vue';
export const Button=defineComponent({name:'WcButton',props:{loading:{type:Boolean,default:false},disabled:{type:Boolean,default:false}},setup(props,{slots,attrs}){return()=>h('button',{...attrs,disabled:props.disabled||props.loading,'aria-busy':props.loading||undefined},props.loading?'Loading…':slots.default?.())}});
