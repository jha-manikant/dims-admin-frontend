"use client";

import PageHeader from "@/components/common/PageHeader";
import AddEditMappingDrawer, {
  MappingDrawerMode,
} from "@/components/manage-data-points/addEditMappingDrawer/AddEditMappingDrawer";
import ManageDataPointsDT from "@/components/manage-data-points/ManageDataPointsDT";
import { Button } from "@/components/ui/button";
import { useDataPointMappings } from "@/contexts/DataPointMappingsContext";
import { DataPointMappingEntity } from "@/lib/dims/mappings";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function MapDataPointsPage() {
  const { mappings, upsertMapping, deleteMapping } = useDataPointMappings();

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<MappingDrawerMode>("add");
  const [selected, setSelected] = useState<DataPointMappingEntity | null>(null);

  const handleAdd = () => {
    setSelected(null);
    setMode("add");
    setIsOpen(true);
  };

  const handleEdit = (row: DataPointMappingEntity) => {
    setSelected(row);
    setMode("edit");
    setIsOpen(true);
  };

  const handleView = (row: DataPointMappingEntity) => {
    setSelected(row);
    setMode("view");
    setIsOpen(true);
  };

  return (
    <div>
      <PageHeader
        pageTitle="Map Data Points"
        actions={[
          <Button key="add-mapping" onClick={handleAdd}>
            <PlusIcon />
            Add a Mapping
          </Button>,
        ]}
      />

      <ManageDataPointsDT
        mappings={mappings}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={deleteMapping}
      />

      <AddEditMappingDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        mode={mode}
        selected={selected}
        onSave={upsertMapping}
      />
    </div>
  );
}

export default MapDataPointsPage;
