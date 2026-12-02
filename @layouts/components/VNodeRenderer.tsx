import type { PropType, VNode } from 'vue'

export const VNodeRenderer = defineComponent({
  name: 'VNodeRenderer',
  props: {
    nodes: {
      type: [Array, Object, Function] as PropType<VNode | VNode[] | (() => VNode)>,
      required: true,
    },
  },
  setup(props) {
    return () => {
      if (typeof props.nodes === 'function')
        return props.nodes()

      return props.nodes
    }
  },
})

// eslint-disable-next-line @typescript-eslint/no-redeclare
export type VNodeRenderer = InstanceType<typeof VNodeRenderer>
