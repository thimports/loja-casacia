import React, { useState } from 'react';
import { ProductVariant } from '@/types/product';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Plus, X, Trash2, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VariantOption {
  name: string;
  values: string[];
}

interface ProductVariantsProps {
  variants: Partial<ProductVariant>[];
  options: VariantOption[];
  onOptionsChange: (options: VariantOption[]) => void;
  onVariantsChange: (variants: Partial<ProductVariant>[]) => void;
  basePrice: number;
}

export const ProductVariants: React.FC<ProductVariantsProps> = ({
  variants,
  options,
  onOptionsChange,
  onVariantsChange,
  basePrice,
}) => {
  const [hasVariants, setHasVariants] = useState(options.length > 0);
  const [newOptionName, setNewOptionName] = useState('');
  const [newOptionValues, setNewOptionValues] = useState('');

  const optionTypes = [
    { name: 'Tamanho', placeholder: 'PP, P, M, G, GG' },
    { name: 'Cor', placeholder: 'Preto, Branco, Azul' },
    { name: 'Material', placeholder: 'Algodão, Poliéster' },
    { name: 'Estilo', placeholder: 'Clássico, Moderno' },
  ];

  const generateVariants = (opts: VariantOption[]) => {
    if (opts.length === 0) {
      onVariantsChange([]);
      return;
    }

    const combinations: string[][] = [];
    
    const generate = (index: number, current: string[]) => {
      if (index === opts.length) {
        combinations.push([...current]);
        return;
      }
      
      for (const value of opts[index].values) {
        current.push(value);
        generate(index + 1, current);
        current.pop();
      }
    };

    generate(0, []);

    const newVariants = combinations.map(combo => ({
      title: combo.join(' / '),
      option1: combo[0] || null,
      option2: combo[1] || null,
      option3: combo[2] || null,
      price: basePrice,
      quantity: 0,
      sku: null,
    }));

    onVariantsChange(newVariants);
  };

  const handleAddOption = () => {
    if (!newOptionName.trim() || !newOptionValues.trim()) return;

    const values = newOptionValues.split(',').map(v => v.trim()).filter(Boolean);
    if (values.length === 0) return;

    const updatedOptions = [...options, { name: newOptionName, values }];
    onOptionsChange(updatedOptions);
    generateVariants(updatedOptions);
    
    setNewOptionName('');
    setNewOptionValues('');
  };

  const handleRemoveOption = (index: number) => {
    const updatedOptions = [...options];
    updatedOptions.splice(index, 1);
    onOptionsChange(updatedOptions);
    generateVariants(updatedOptions);
  };

  const handleUpdateOptionValue = (optionIndex: number, valueIndex: number, newValue: string) => {
    const updatedOptions = [...options];
    updatedOptions[optionIndex].values[valueIndex] = newValue;
    onOptionsChange(updatedOptions);
    generateVariants(updatedOptions);
  };

  const handleAddValueToOption = (optionIndex: number, value: string) => {
    if (!value.trim()) return;
    const updatedOptions = [...options];
    updatedOptions[optionIndex].values.push(value.trim());
    onOptionsChange(updatedOptions);
    generateVariants(updatedOptions);
  };

  const handleRemoveValueFromOption = (optionIndex: number, valueIndex: number) => {
    const updatedOptions = [...options];
    updatedOptions[optionIndex].values.splice(valueIndex, 1);
    
    if (updatedOptions[optionIndex].values.length === 0) {
      updatedOptions.splice(optionIndex, 1);
    }
    
    onOptionsChange(updatedOptions);
    generateVariants(updatedOptions);
  };

  const handleVariantChange = (index: number, field: keyof ProductVariant, value: any) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: value };
    onVariantsChange(updated);
  };

  const toggleVariants = () => {
    if (hasVariants) {
      onOptionsChange([]);
      onVariantsChange([]);
    }
    setHasVariants(!hasVariants);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Variantes</h3>
        <div className="flex items-center gap-2">
          <Checkbox 
            id="hasVariants" 
            checked={hasVariants} 
            onCheckedChange={() => toggleVariants()} 
          />
          <Label htmlFor="hasVariants" className="text-sm cursor-pointer">
            Este produto tem opções, como tamanho ou cor
          </Label>
        </div>
      </div>

      {hasVariants && (
        <div className="space-y-6">
          {/* Options */}
          {options.map((option, optIndex) => (
            <div key={optIndex} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Label className="font-medium">{option.name}</Label>
                <Button 
                  type="button"
                  variant="ghost" 
                  size="sm"
                  onClick={() => handleRemoveOption(optIndex)}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {option.values.map((value, valIndex) => (
                  <div key={valIndex} className="flex items-center gap-1">
                    <Badge variant="secondary" className="pl-3 pr-1 py-1">
                      <span className="mr-1">{value}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveValueFromOption(optIndex, valIndex)}
                        className="hover:bg-muted rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  </div>
                ))}
                <Input
                  placeholder="Adicionar valor..."
                  className="w-32 h-7 text-sm"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddValueToOption(optIndex, e.currentTarget.value);
                      e.currentTarget.value = '';
                    }
                  }}
                />
              </div>
            </div>
          ))}

          {/* Add new option */}
          {options.length < 3 && (
            <div className="border rounded-lg p-4 space-y-3 border-dashed">
              <Label className="text-sm text-muted-foreground">Adicionar opção</Label>
              <div className="flex gap-3">
                <div className="flex-1">
                  <select
                    className="w-full h-9 px-3 rounded-md border bg-background text-sm"
                    value={newOptionName}
                    onChange={(e) => setNewOptionName(e.target.value)}
                  >
                    <option value="">Selecionar tipo...</option>
                    {optionTypes
                      .filter(type => !options.some(o => o.name === type.name))
                      .map(type => (
                        <option key={type.name} value={type.name}>{type.name}</option>
                      ))
                    }
                    <option value="custom">Outro...</option>
                  </select>
                </div>
                <div className="flex-[2]">
                  <Input
                    placeholder={optionTypes.find(t => t.name === newOptionName)?.placeholder || "Valores separados por vírgula"}
                    value={newOptionValues}
                    onChange={(e) => setNewOptionValues(e.target.value)}
                  />
                </div>
                <Button 
                  type="button"
                  onClick={handleAddOption}
                  disabled={!newOptionName || !newOptionValues}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Variants table */}
          {variants.length > 0 && (
            <div className="space-y-3">
              <Label className="text-sm font-medium">Variantes ({variants.length})</Label>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-8"></TableHead>
                      <TableHead>Variante</TableHead>
                      <TableHead className="w-32">Preço</TableHead>
                      <TableHead className="w-24">Estoque</TableHead>
                      <TableHead className="w-32">SKU</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {variants.map((variant, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                        </TableCell>
                        <TableCell className="font-medium">{variant.title}</TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            value={variant.price ?? ''}
                            onChange={(e) => handleVariantChange(index, 'price', parseFloat(e.target.value) || 0)}
                            className="h-8"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            value={variant.quantity ?? 0}
                            onChange={(e) => handleVariantChange(index, 'quantity', parseInt(e.target.value) || 0)}
                            className="h-8"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            placeholder="SKU"
                            value={variant.sku ?? ''}
                            onChange={(e) => handleVariantChange(index, 'sku', e.target.value)}
                            className="h-8"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
