import {showDialog, type RecordAction} from "attio/client"
import {HeadcountEnrichmentDialog} from "./headcount-enrichment-dialog"

export const recordAction: RecordAction = {
    id: "headcount-enrichment",
    label: "Headcount Enrichment",
    icon: "Attributes",
    objects: ["companies"],
    onTrigger: async ({recordId}) => {
        showDialog({
            title: "Headcount Enrichment",
            Dialog: ({hideDialog}) => {
                return <HeadcountEnrichmentDialog recordId={recordId} hideDialog={hideDialog} />
            },
        })
    },
}
